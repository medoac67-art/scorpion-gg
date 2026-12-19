use reqwest::Client;
use std::time::Duration;
use tauri_plugin_opener::OpenerExt;

const CATALOG_BASE: &str = "https://hydra-api-us-east-1.losbroxas.org";

fn http_client() -> Result<Client, String> {
    Client::builder()
        .timeout(Duration::from_secs(45))
        .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) ScorpionGG/7.0")
        .build()
        .map_err(|e| format!("Failed to build HTTP client: {e}"))
}

#[tauri::command]
async fn fetch_remote_json(url: String) -> Result<String, String> {
    let trimmed = url.trim();
    if !(trimmed.starts_with("https://") || trimmed.starts_with("http://")) {
        return Err("Only http/https URLs are allowed".to_string());
    }
    let client = http_client()?;
    let res = client
        .get(trimmed)
        .send()
        .await
        .map_err(|e| format!("Network error: {e}"))?;
    let status = res.status();
    let body = res
        .text()
        .await
        .map_err(|e| format!("Failed to read response: {e}"))?;
    if !status.is_success() {
        return Err(format!("HTTP {status}"));
    }
    Ok(body)
}

#[tauri::command]
async fn fetch_catalogue(category: String, take: u32, skip: u32) -> Result<String, String> {
    let cat = match category.to_lowercase().as_str() {
        "weekly" => "weekly",
        "achievements" => "achievements",
        _ => "hot",
    };
    let take_clamped = take.clamp(1, 48);
    let url = format!("{CATALOG_BASE}/catalogue/{cat}?take={take_clamped}&skip={skip}");
    fetch_remote_json(url).await
}

#[tauri::command]
async fn search_catalogue(payload_json: String) -> Result<String, String> {
    let client = http_client()?;
    let res = client
        .post(format!("{CATALOG_BASE}/catalogue/search"))
        .header("Content-Type", "application/json")
        .body(payload_json)
        .send()
        .await
        .map_err(|e| format!("Search request failed: {e}"))?;
    let status = res.status();
    let body = res
        .text()
        .await
        .map_err(|e| format!("Failed to read search response: {e}"))?;
    if !status.is_success() {
        return Err(format!("HTTP {status}"));
    }
    Ok(body)
}

#[tauri::command]
async fn fetch_reviews(
    object_id: String,
    sort_by: String,
    take: u32,
    skip: u32,
) -> Result<String, String> {
    let clean_id: String = object_id.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_').collect();
    let clean_sort: String = sort_by.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '_').collect();
    let take_clamped = take.clamp(1, 50);
    let url = format!(
        "{CATALOG_BASE}/games/steam/{clean_id}/reviews?take={take_clamped}&skip={skip}&sortBy={clean_sort}"
    );
    fetch_remote_json(url).await
}

#[tauri::command]
async fn fetch_steam_details(appid: u64) -> Result<String, String> {
    let url = format!("https://store.steampowered.com/api/appdetails?appids={appid}&l=english&cc=US");
    fetch_remote_json(url).await
}

#[tauri::command]
fn open_external(app: tauri::AppHandle, url: String) -> Result<(), String> {
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|e| format!("Failed to open link: {e}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            fetch_remote_json,
            fetch_catalogue,
            search_catalogue,
            fetch_reviews,
            fetch_steam_details,
            open_external
        ])
        .run(tauri::generate_context!())
        .expect("error while running Scorpion GG desktop application");
}
