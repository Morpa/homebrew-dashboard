pub mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            commands::list_installed,
            commands::list_outdated,
            commands::search_packages,
            commands::upgrade_package,
            commands::upgrade_all,
            commands::uninstall_package,
            commands::install_package,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
