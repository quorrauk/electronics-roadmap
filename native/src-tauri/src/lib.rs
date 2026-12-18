// Sparkbench native shell. The whole app is the web code in ../app; this only
// opens a window, lets links open in the system browser, and (on desktop)
// installs signed updates when you press Update in Settings. No other native
// access is granted (see capabilities/).
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default().plugin(tauri_plugin_opener::init());
    #[cfg(desktop)]
    let builder = builder
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init());
    builder
        .run(tauri::generate_context!())
        .expect("error while running Sparkbench");
}
