// Sparkbench native shell. The whole app is the web code in ../app; this opens a window,
// lets links open in the system browser, carries sync messages between your devices
// (sync.rs), and (on desktop) installs signed updates when you press Update in Settings.
// No other native access is granted (see capabilities/).
mod sync;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(sync::Lan::default())
        .invoke_handler(tauri::generate_handler![
            sync::gh_device_start,
            sync::gh_device_poll,
            sync::lan_listen,
            sync::lan_reply,
            sync::lan_exchange,
            sync::save_download
        ]);
    #[cfg(desktop)]
    let builder = builder
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init());
    builder
        .run(tauri::generate_context!())
        .expect("error while running Sparkbench");
}
