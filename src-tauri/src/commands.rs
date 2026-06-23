use serde::{Deserialize, Serialize};
use std::process::Stdio;
use tauri::{AppHandle, Emitter};
use tokio::io::{AsyncBufReadExt, BufReader};
use tokio::process::Command;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Package {
    pub name: String,
    pub version: String,
    #[serde(rename = "latestVersion")]
    pub latest_version: String,
    #[serde(rename = "type")]
    pub pkg_type: String,
    pub description: String,
    pub outdated: bool,
}

fn brew_path() -> String {
    // Apple Silicon default, falls back to Intel path
    if std::path::Path::new("/opt/homebrew/bin/brew").exists() {
        "/opt/homebrew/bin/brew".to_string()
    } else {
        "/usr/local/bin/brew".to_string()
    }
}

#[tauri::command]
pub async fn list_installed() -> Result<Vec<Package>, String> {
    // brew info --json=v2 --installed
    let output = std::process::Command::new(brew_path())
        .args(["info", "--json=v2", "--installed"])
        .output()
        .map_err(|e| e.to_string())?;

    if !output.status.success() {
        return Err(String::from_utf8_lossy(&output.stderr).to_string());
    }

    let json: serde_json::Value =
        serde_json::from_slice(&output.stdout).map_err(|e| e.to_string())?;

    let mut packages: Vec<Package> = Vec::new();

    // Formulae
    if let Some(formulae) = json["formulae"].as_array() {
        for f in formulae {
            let name = f["name"].as_str().unwrap_or("").to_string();
            let desc = f["desc"].as_str().unwrap_or("").to_string();
            let version = f["installed"]
                .as_array()
                .and_then(|a| a.first())
                .and_then(|i| i["version"].as_str())
                .unwrap_or("")
                .to_string();
            let latest = f["versions"]["stable"].as_str().unwrap_or("").to_string();
            let outdated = f["outdated"].as_bool().unwrap_or(false);

            packages.push(Package {
                name,
                version,
                latest_version: latest.clone(),
                pkg_type: "formula".to_string(),
                description: desc,
                outdated,
            });
        }
    }

    // Casks
    if let Some(casks) = json["casks"].as_array() {
        for c in casks {
            let name = c["token"].as_str().unwrap_or("").to_string();
            let desc = c["desc"].as_str().unwrap_or("").to_string();
            let version = c["installed"].as_str().unwrap_or("").to_string();
            let latest = c["version"].as_str().unwrap_or("").to_string();
            let outdated = c["outdated"].as_bool().unwrap_or(false);

            packages.push(Package {
                name,
                version,
                latest_version: latest,
                pkg_type: "cask".to_string(),
                description: desc,
                outdated,
            });
        }
    }

    Ok(packages)
}

#[tauri::command]
pub async fn list_outdated() -> Result<Vec<Package>, String> {
    let all = list_installed().await?;
    Ok(all.into_iter().filter(|p| p.outdated).collect())
}

#[tauri::command]
pub async fn search_packages(query: String) -> Result<Vec<Package>, String> {
    let output = std::process::Command::new(brew_path())
        .args(["search", "--formula", &query])
        .output()
        .map_err(|e| e.to_string())?;

    let stdout = String::from_utf8_lossy(&output.stdout);
    let names: Vec<&str> = stdout
        .lines()
        .filter(|l| !l.is_empty() && !l.starts_with('='))
        .collect();

    // Fetch info for first 20 results
    let limited: Vec<&str> = names.iter().take(20).cloned().collect();
    if limited.is_empty() {
        return Ok(vec![]);
    }

    let info_output = std::process::Command::new(brew_path())
        .args({
            let mut args = vec!["info", "--json=v1"];
            args.extend(limited.iter().cloned());
            args
        })
        .output()
        .map_err(|e| e.to_string())?;

    let json: serde_json::Value =
        serde_json::from_slice(&info_output.stdout).unwrap_or(serde_json::Value::Array(vec![]));

    let mut packages = vec![];
    if let Some(formulae) = json.as_array() {
        for f in formulae {
            packages.push(Package {
                name: f["name"].as_str().unwrap_or("").to_string(),
                version: "".to_string(),
                latest_version: f["versions"]["stable"].as_str().unwrap_or("").to_string(),
                pkg_type: "formula".to_string(),
                description: f["desc"].as_str().unwrap_or("").to_string(),
                outdated: false,
            });
        }
    }

    Ok(packages)
}

async fn run_brew_streaming(app: AppHandle, args: Vec<&str>) -> Result<(), String> {
    let mut child = Command::new(brew_path())
        .args(&args)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| e.to_string())?;

    let stdout = child.stdout.take().unwrap();
    let stderr = child.stderr.take().unwrap();

    let app_clone = app.clone();
    let mut stdout_reader = BufReader::new(stdout).lines();
    tokio::spawn(async move {
        while let Ok(Some(line)) = stdout_reader.next_line().await {
            let _ = app_clone.emit("brew-output", line);
        }
    });

    let mut stderr_reader = BufReader::new(stderr).lines();
    tokio::spawn(async move {
        while let Ok(Some(line)) = stderr_reader.next_line().await {
            let _ = app.emit("brew-output", line);
        }
    });

    let status = child.wait().await.map_err(|e| e.to_string())?;
    if status.success() {
        Ok(())
    } else {
        Err("Command failed".to_string())
    }
}

#[tauri::command]
pub async fn upgrade_package(app: AppHandle, name: String) -> Result<(), String> {
    run_brew_streaming(app, vec!["upgrade", &name]).await
}

#[tauri::command]
pub async fn upgrade_all(app: AppHandle) -> Result<(), String> {
    run_brew_streaming(app, vec!["upgrade"]).await
}

#[tauri::command]
pub async fn uninstall_package(name: String) -> Result<(), String> {
    let output = std::process::Command::new(brew_path())
        .args(["uninstall", &name])
        .output()
        .map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok(())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

#[tauri::command]
pub async fn install_package(app: AppHandle, name: String) -> Result<(), String> {
    run_brew_streaming(app, vec!["install", &name]).await
}
