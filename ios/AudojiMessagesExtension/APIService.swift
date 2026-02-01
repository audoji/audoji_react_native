import Foundation
import os.log

enum APIError: Error {
    case invalidURL
    case noData
    case decodingError
    case unauthorized
    case networkError(Error)
}

class APIService {
    static let shared = APIService()
    
    private let baseURL = AppConstants.baseURL
    private let session: URLSession
    private let logger = OSLog(subsystem: "com.audoji.messages", category: "APIService")
    
    private init() {
        // Configure session to ignore cache to avoid 304 responses
        let config = URLSessionConfiguration.default
        config.requestCachePolicy = .reloadIgnoringLocalCacheData
        config.urlCache = nil
        self.session = URLSession(configuration: config)
        
        // Log base URL on initialization
        os_log("🚀 [APIService] Initialized with baseURL: %{public}@", log: logger, type: .info, baseURL)
    }
    
    // MARK: - Favorites
    
    func getFavorites(completion: @escaping (Result<[Audoji], APIError>) -> Void) {
        guard let token = KeychainHelper.getToken() else {
            completion(.failure(.unauthorized))
            return
        }
        
        guard let url = URL(string: "\(baseURL)/favorite/") else {
            os_log("❌ [APIService] Invalid URL: %{public}@", log: logger, type: .error, "\(baseURL)/favorite/")
            completion(.failure(.invalidURL))
            return
        }
        
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        // Log request details
        os_log("📤 [APIService] GET %{public}@", log: logger, type: .info, url.absoluteString)
        os_log("📤 [APIService] Headers: Authorization=Bearer ***, Content-Type=application/json", log: logger, type: .debug)
        
        session.dataTask(with: request) { [weak self] data, response, error in
            guard let self = self else { return }
            
            if let error = error {
                os_log("❌ [APIService] Network error: %{public}@", log: self.logger, type: .error, error.localizedDescription)
                completion(.failure(.networkError(error)))
                return
            }
            
            guard let httpResponse = response as? HTTPURLResponse else {
                os_log("❌ [APIService] Invalid HTTP response", log: self.logger, type: .error)
                completion(.failure(.noData))
                return
            }
            
            os_log("📡 [APIService] getFavorites response: %d", log: self.logger, type: .info, httpResponse.statusCode)
            
            if httpResponse.statusCode == 401 {
                os_log("❌ [APIService] Unauthorized (401)", log: self.logger, type: .error)
                completion(.failure(.unauthorized))
                return
            }
            
            // Check for successful status codes (200-299)
            guard (200...299).contains(httpResponse.statusCode) else {
                os_log("❌ [APIService] HTTP error: %d", log: self.logger, type: .error, httpResponse.statusCode)
                if let data = data, let errorString = String(data: data, encoding: .utf8) {
                    os_log("❌ [APIService] Error response: %{public}@", log: self.logger, type: .error, errorString)
                }
                completion(.failure(.noData))
                return
            }
            
            guard let data = data, !data.isEmpty else {
                os_log("❌ [APIService] No data in response", log: self.logger, type: .error)
                completion(.failure(.noData))
                return
            }
            
            // Log response data (truncated for readability)
            if let responseString = String(data: data, encoding: .utf8) {
                let preview = String(responseString.prefix(500))
                os_log("📦 [APIService] Response preview: %{public}@", log: self.logger, type: .debug, preview)
            }
            
            do {
                let response = try JSONDecoder().decode(APIResponse<[Favorite]>.self, from: data)
                // Filter out favorites where the audoji was deleted (null)
                let validFavorites = response.data.filter { $0.audoji != nil }
                let audojis = validFavorites.compactMap { $0.audoji }
                os_log("✅ [APIService] Decoded %d favorites, %d valid (filtered %d deleted)", log: self.logger, type: .info, response.data.count, audojis.count, response.data.count - audojis.count)
                completion(.success(audojis))
            } catch {
                os_log("❌ [APIService] Decoding error: %{public}@", log: self.logger, type: .error, error.localizedDescription)
                if let decodingError = error as? DecodingError {
                    switch decodingError {
                    case .keyNotFound(let key, let context):
                        os_log("❌ Key '%{public}@' not found: %{public}@", log: self.logger, type: .error, key.stringValue, context.debugDescription)
                    case .typeMismatch(let type, let context):
                        os_log("❌ Type mismatch for type %{public}@: %{public}@", log: self.logger, type: .error, String(describing: type), context.debugDescription)
                    case .valueNotFound(let type, let context):
                        os_log("❌ Value not found for type %{public}@: %{public}@", log: self.logger, type: .error, String(describing: type), context.debugDescription)
                    case .dataCorrupted(let context):
                        os_log("❌ Data corrupted: %{public}@", log: self.logger, type: .error, context.debugDescription)
                    @unknown default:
                        os_log("❌ Unknown decoding error", log: self.logger, type: .error)
                    }
                }
                completion(.failure(.decodingError))
            }
        }.resume()
    }
    
    // MARK: - Search Audojis
    
    func searchAudojis(search: String? = nil, mood: String? = nil, page: Int = 1, limit: Int = 50, completion: @escaping (Result<AudojiSearchResponse, APIError>) -> Void) {
        var components = URLComponents(string: "\(baseURL)/audoji")
        guard components != nil else {
            print("Invalid base URL: \(baseURL)")
            completion(.failure(.invalidURL))
            return
        }
        
        var queryItems: [URLQueryItem] = [
            URLQueryItem(name: "page", value: "\(page)"),
            URLQueryItem(name: "limit", value: "\(limit)")
        ]
        
        if let search = search, !search.isEmpty {
            queryItems.append(URLQueryItem(name: "search", value: search))
        }
        
        if let mood = mood, !mood.isEmpty {
            queryItems.append(URLQueryItem(name: "mood", value: mood))
        }
        
        components?.queryItems = queryItems
        
        guard let url = components?.url else {
            print("Failed to construct URL from components")
            completion(.failure(.invalidURL))
            return
        }
        
        os_log("📤 [APIService] GET %{public}@", log: logger, type: .info, url.absoluteString)
        if let search = search {
            os_log("📤 [APIService] Search query: %{public}@", log: logger, type: .debug, search)
        }
        if let mood = mood {
            os_log("📤 [APIService] Mood filter: %{public}@", log: logger, type: .debug, mood)
        }
        
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        // Add auth token if available (optional for search)
        if let token = KeychainHelper.getToken() {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
            os_log("📤 [APIService] Auth token included", log: logger, type: .debug)
        } else {
            os_log("📤 [APIService] No auth token (public search)", log: logger, type: .debug)
        }
        
        session.dataTask(with: request) { [weak self] data, response, error in
            guard let self = self else { return }
            
            if let error = error {
                os_log("❌ [APIService] Network error: %{public}@", log: self.logger, type: .error, error.localizedDescription)
                completion(.failure(.networkError(error)))
                return
            }
            
            guard let httpResponse = response as? HTTPURLResponse else {
                os_log("❌ [APIService] Invalid HTTP response", log: self.logger, type: .error)
                completion(.failure(.noData))
                return
            }
            
            os_log("📡 [APIService] searchAudojis response: %d", log: self.logger, type: .info, httpResponse.statusCode)
            
            guard httpResponse.statusCode == 200 else {
                os_log("❌ [APIService] HTTP error: %d", log: self.logger, type: .error, httpResponse.statusCode)
                if let data = data, let errorString = String(data: data, encoding: .utf8) {
                    os_log("❌ [APIService] Error response: %{public}@", log: self.logger, type: .error, errorString)
                }
                completion(.failure(.noData))
                return
            }
            
            guard let data = data else {
                os_log("❌ [APIService] No data in response", log: self.logger, type: .error)
                completion(.failure(.noData))
                return
            }
            
            // Log response data (truncated for readability)
            if let responseString = String(data: data, encoding: .utf8) {
                let preview = String(responseString.prefix(500))
                os_log("📦 [APIService] Response preview: %{public}@", log: self.logger, type: .debug, preview)
            }
            
            do {
                let response = try JSONDecoder().decode(APIResponse<AudojiSearchResponse>.self, from: data)
                os_log("✅ [APIService] Successfully decoded %d audojis", log: self.logger, type: .info, response.data.data.count)
                completion(.success(response.data))
            } catch {
                os_log("❌ [APIService] Decoding error: %{public}@", log: self.logger, type: .error, error.localizedDescription)
                if let decodingError = error as? DecodingError {
                    switch decodingError {
                    case .keyNotFound(let key, let context):
                        os_log("❌ Key '%{public}@' not found: %{public}@", log: self.logger, type: .error, key.stringValue, context.debugDescription)
                    case .typeMismatch(let type, let context):
                        os_log("❌ Type mismatch for type %{public}@: %{public}@", log: self.logger, type: .error, String(describing: type), context.debugDescription)
                    case .valueNotFound(let type, let context):
                        os_log("❌ Value not found for type %{public}@: %{public}@", log: self.logger, type: .error, String(describing: type), context.debugDescription)
                    case .dataCorrupted(let context):
                        os_log("❌ Data corrupted: %{public}@", log: self.logger, type: .error, context.debugDescription)
                    @unknown default:
                        os_log("❌ Unknown decoding error", log: self.logger, type: .error)
                    }
                }
                if let responseString = String(data: data, encoding: .utf8) {
                    os_log("❌ [APIService] Full response: %{public}@", log: self.logger, type: .error, responseString)
                }
                completion(.failure(.decodingError))
            }
        }.resume()
    }
}

