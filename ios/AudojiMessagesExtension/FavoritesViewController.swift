import UIKit
import Messages
import AVFoundation

class FavoritesViewController: UIViewController {
    private var collectionView: UICollectionView!
    private var audojis: [Audoji] = []
    private var isLoading = false
    private var audioPlayer: AVAudioPlayer?
    private var currentlyPlayingIndex: Int?
    private var noAuthContainerView: UIView?
    
    weak var messagesViewController: MSMessagesAppViewController?
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupUI()
        loadFavorites()
    }
    
    private func setupUI() {
        // Background color matching main app (#2b2b2b)
        let darkBackground = UIColor(red: 0.169, green: 0.169, blue: 0.169, alpha: 1.0) // #2b2b2b
        view.backgroundColor = darkBackground
        
        let layout = UICollectionViewFlowLayout()
        layout.minimumInteritemSpacing = 0
        layout.minimumLineSpacing = 12
        layout.sectionInset = UIEdgeInsets(top: 16, left: 6, bottom: 16, right: 6)
        
        collectionView = UICollectionView(frame: .zero, collectionViewLayout: layout)
        collectionView.backgroundColor = darkBackground
        collectionView.delegate = self
        collectionView.dataSource = self
        collectionView.register(AudojiCollectionCell.self, forCellWithReuseIdentifier: AudojiCollectionCell.identifier)
        collectionView.translatesAutoresizingMaskIntoConstraints = false
        
        view.addSubview(collectionView)
        
        NSLayoutConstraint.activate([
            collectionView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            collectionView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            collectionView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            collectionView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
    }
    
    func loadFavorites() {
        guard !isLoading else { return }
        
        if !KeychainHelper.hasToken() {
            showNoAuthMessage()
            return
        }
        
        isLoading = true
        
        APIService.shared.getFavorites { [weak self] result in
            DispatchQueue.main.async {
                self?.isLoading = false
                
                switch result {
                case .success(let audojis):
                    self?.audojis = audojis
                    self?.collectionView.reloadData()
                    
                    // Clear any existing "no auth" message first
                    self?.hideEmptyState()
                    
                    if audojis.isEmpty {
                        self?.showEmptyState()
                    }
                    
                case .failure(.unauthorized):
                    print("❌ [FavoritesViewController] Unauthorized - no token or token invalid")
                    self?.audojis = []
                    self?.collectionView.reloadData()
                    self?.showNoAuthMessage()
                    
                case .failure(let error):
                    print("❌ [FavoritesViewController] Error loading favorites: \(error)")
                    switch error {
                    case .networkError(let underlyingError):
                        print("❌ [FavoritesViewController] Network error: \(underlyingError.localizedDescription)")
                    case .decodingError:
                        print("❌ [FavoritesViewController] JSON decoding error")
                    case .noData:
                        print("❌ [FavoritesViewController] No data received")
                    default:
                        break
                    }
                    self?.showErrorState()
                }
            }
        }
    }
    
    private func showNoAuthMessage() {
        // Remove existing no-auth container if present
        noAuthContainerView?.removeFromSuperview()
        noAuthContainerView = nil
        
        // Also remove any existing labels (for backward compatibility)
        view.subviews.forEach { 
            if $0 is UILabel && $0 != collectionView {
                $0.removeFromSuperview()
            }
        }
        
        // Create container view for centered content
        let containerView = UIView()
        containerView.translatesAutoresizingMaskIntoConstraints = false
        noAuthContainerView = containerView
        view.addSubview(containerView)
        
        // Create label
        let label = UILabel()
        label.text = "Please sign in to view your favorites"
        label.textAlignment = .center
        label.numberOfLines = 0
        label.textColor = .white
        label.font = UIFont.systemFont(ofSize: 16)
        label.translatesAutoresizingMaskIntoConstraints = false
        containerView.addSubview(label)
        
        // Create sign in button
        let signInButton = UIButton(type: .system)
        signInButton.setTitle("Open Audoji App", for: .normal)
        signInButton.setTitleColor(.white, for: .normal)
        signInButton.backgroundColor = UIColor(red: 1.0, green: 0.4, blue: 0.32, alpha: 1.0) // Primary color #FF6652
        signInButton.layer.cornerRadius = 8
        signInButton.titleLabel?.font = UIFont.systemFont(ofSize: 16, weight: .semibold)
        signInButton.translatesAutoresizingMaskIntoConstraints = false
        signInButton.addTarget(self, action: #selector(openMainApp), for: .touchUpInside)
        containerView.addSubview(signInButton)
        
        // Layout constraints
        NSLayoutConstraint.activate([
            // Container view centered
            containerView.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            containerView.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            containerView.leadingAnchor.constraint(greaterThanOrEqualTo: view.leadingAnchor, constant: 32),
            containerView.trailingAnchor.constraint(lessThanOrEqualTo: view.trailingAnchor, constant: -32),
            
            // Label
            label.topAnchor.constraint(equalTo: containerView.topAnchor),
            label.leadingAnchor.constraint(equalTo: containerView.leadingAnchor),
            label.trailingAnchor.constraint(equalTo: containerView.trailingAnchor),
            
            // Button
            signInButton.topAnchor.constraint(equalTo: label.bottomAnchor, constant: 24),
            signInButton.leadingAnchor.constraint(equalTo: containerView.leadingAnchor),
            signInButton.trailingAnchor.constraint(equalTo: containerView.trailingAnchor),
            signInButton.bottomAnchor.constraint(equalTo: containerView.bottomAnchor),
            signInButton.heightAnchor.constraint(equalToConstant: 50)
        ])
    }
    
    @objc private func openMainApp() {
        // Use extension context to open the main app via URL scheme
        guard let extensionContext = messagesViewController?.extensionContext else {
            // Fallback to alert if extension context is unavailable
            let alert = UIAlertController(
                title: "Sign In Required",
                message: "Please open the Audoji app to sign in and view your favorites. After signing in, your favorites will be available here.",
                preferredStyle: .alert
            )
            alert.addAction(UIAlertAction(title: "OK", style: .default))
            present(alert, animated: true)
            return
        }
        
        // Open main app using custom URL schemea
        if let url = URL(string: "audoji://") {
            extensionContext.open(url, completionHandler: { success in
                if !success {
                    print("❌ [FavoritesViewController] Failed to open main app")
                    DispatchQueue.main.async {
                        let alert = UIAlertController(
                            title: "Unable to Open App",
                            message: "Please open the Audoji app manually to sign in.",
                            preferredStyle: .alert
                        )
                        alert.addAction(UIAlertAction(title: "OK", style: .default))
                        self.present(alert, animated: true)
                    }
                }
            })
        }
    }
    
    private func showEmptyState() {
        let label = UILabel()
        label.text = "No favorites yet.\nAdd favorites in the main Audoji app!"
        label.textAlignment = .center
        label.numberOfLines = 0
        label.textColor = .white
        label.translatesAutoresizingMaskIntoConstraints = false
        
        view.subviews.forEach { if $0 is UILabel && $0 != collectionView { $0.removeFromSuperview() } }
        view.addSubview(label)
        
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            label.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 32),
            label.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -32)
        ])
    }
    
    private func showErrorState() {
        let label = UILabel()
        label.text = "Failed to load favorites.\nPlease try again later."
        label.textAlignment = .center
        label.numberOfLines = 0
        label.textColor = .systemRed
        label.translatesAutoresizingMaskIntoConstraints = false
        
        view.subviews.forEach { if $0 is UILabel && $0 != collectionView { $0.removeFromSuperview() } }
        view.addSubview(label)
        
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            label.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 32),
            label.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -32)
        ])
    }
    
    private func hideEmptyState() {
        // Remove no-auth container
        noAuthContainerView?.removeFromSuperview()
        noAuthContainerView = nil
        
        // Remove any existing labels (for backward compatibility)
        view.subviews.forEach { 
            if $0 is UILabel && $0 != collectionView {
                $0.removeFromSuperview()
            }
        }
    }
    
    private func playAudoji(at index: Int) {
        let audoji = audojis[index]
        
        // If same audoji is playing, stop it
        if currentlyPlayingIndex == index {
            audioPlayer?.stop()
            audioPlayer = nil
            currentlyPlayingIndex = nil
            collectionView.reloadItems(at: [IndexPath(item: index, section: 0)])
            return
        }
        
        // Stop current player if any
        audioPlayer?.stop()
        currentlyPlayingIndex = nil
        
        // Get full URL for audio
        guard let audojiUrl = audoji.audojiUrl, !audojiUrl.isEmpty else {
            print("❌ No audio URL for audoji: \(audoji.id)")
            return
        }
        
        let audioURLString: String
        if audojiUrl.hasPrefix("http") {
            audioURLString = audojiUrl
        } else {
            // Construct S3 URL from key
            // Backend stores keys like "audio_segments/timestamp-filename.wav"
            // S3 bucket: audojistore, region: us-east-1
            audioURLString = "https://audojistore.s3.us-east-1.amazonaws.com/\(audojiUrl)"
        }
        
        guard let url = URL(string: audioURLString) else {
            print("Invalid audio URL: \(audioURLString)")
            return
        }
        
        // Download and play audio
        URLSession.shared.dataTask(with: url) { [weak self] data, response, error in
            guard let data = data, error == nil else {
                print("Error downloading audio: \(error?.localizedDescription ?? "unknown")")
                return
            }
            
            DispatchQueue.main.async {
                do {
                    self?.audioPlayer = try AVAudioPlayer(data: data)
                    self?.audioPlayer?.delegate = self
                    self?.audioPlayer?.play()
                    self?.currentlyPlayingIndex = index
                    self?.collectionView.reloadItems(at: [IndexPath(item: index, section: 0)])
                } catch {
                    print("Error playing audio: \(error.localizedDescription)")
                }
            }
        }.resume()
    }
    
    private func insertAudojiToConversation(_ audoji: Audoji) {
        guard let messagesVC = messagesViewController else { return }
        
        let audojiURL = "\(AppConstants.siteURL)/single-audoji?search=\(audoji.id)"
        
        if let url = URL(string: audojiURL) {
            messagesVC.activeConversation?.insertText(audojiURL)
            messagesVC.requestPresentationStyle(.compact)
        }
    }
}

// MARK: - UICollectionViewDataSource

extension FavoritesViewController: UICollectionViewDataSource {
    func collectionView(_ collectionView: UICollectionView, numberOfItemsInSection section: Int) -> Int {
        return audojis.count
    }
    
    func collectionView(_ collectionView: UICollectionView, cellForItemAt indexPath: IndexPath) -> UICollectionViewCell {
        let cell = collectionView.dequeueReusableCell(withReuseIdentifier: AudojiCollectionCell.identifier, for: indexPath) as! AudojiCollectionCell
        
        let audoji = audojis[indexPath.item]
        let isPlaying = currentlyPlayingIndex == indexPath.item
        cell.configure(with: audoji, isPlaying: isPlaying)
        
        cell.playButtonAction = { [weak self] in
            self?.playAudoji(at: indexPath.item)
        }
        
        return cell
    }
}

// MARK: - UICollectionViewDelegate

extension FavoritesViewController: UICollectionViewDelegate {
    func collectionView(_ collectionView: UICollectionView, didSelectItemAt indexPath: IndexPath) {
        let audoji = audojis[indexPath.item]
        insertAudojiToConversation(audoji)
    }
}

// MARK: - UICollectionViewDelegateFlowLayout

extension FavoritesViewController: UICollectionViewDelegateFlowLayout {
    func collectionView(_ collectionView: UICollectionView, layout collectionViewLayout: UICollectionViewLayout, sizeForItemAt indexPath: IndexPath) -> CGSize {
        let width = collectionView.bounds.width - 12 // 6px padding on each side
        return CGSize(width: width, height: 96)
    }
}

// MARK: - AVAudioPlayerDelegate

extension FavoritesViewController: AVAudioPlayerDelegate {
    func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        if let index = currentlyPlayingIndex {
            currentlyPlayingIndex = nil
            collectionView.reloadItems(at: [IndexPath(item: index, section: 0)])
        }
    }
}

