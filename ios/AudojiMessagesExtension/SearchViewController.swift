import UIKit
import Messages
import AVFoundation

class SearchViewController: UIViewController {
    private var collectionView: UICollectionView!
    private var searchBar: UISearchBar!
    private var audojis: [Audoji] = []
    private var isLoading = false
    private var currentPage = 1
    private var hasMorePages = true
    private var audioPlayer: AVAudioPlayer?
    private var currentlyPlayingIndex: Int?
    private var searchTimer: Timer?
    
    weak var messagesViewController: MSMessagesAppViewController?
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupUI()
        loadInitialAudojis()
    }
    
    private func setupUI() {
        // Background color matching main app (#2b2b2b)
        let darkBackground = UIColor(red: 0.169, green: 0.169, blue: 0.169, alpha: 1.0) // #2b2b2b
        view.backgroundColor = darkBackground
        
        // Create container view for search bar with liquid glass effect
        let searchContainerView = UIView()
        searchContainerView.backgroundColor = .clear
        searchContainerView.translatesAutoresizingMaskIntoConstraints = false
        
        // Add border radius to container
        searchContainerView.layer.cornerRadius = 16
        searchContainerView.clipsToBounds = false
        
        // Add subtle shadow for floating effect
        searchContainerView.layer.shadowColor = UIColor.black.cgColor
        searchContainerView.layer.shadowOffset = CGSize(width: 0, height: 2)
        searchContainerView.layer.shadowRadius = 4
        searchContainerView.layer.shadowOpacity = 0.15
        
        // Apply native iOS liquid glass blur effect
        let blurEffect = UIBlurEffect(style: .systemMaterialDark)
        let blurEffectView = UIVisualEffectView(effect: blurEffect)
        blurEffectView.translatesAutoresizingMaskIntoConstraints = false
        blurEffectView.layer.cornerRadius = 16
        blurEffectView.clipsToBounds = true
        searchContainerView.addSubview(blurEffectView)
        
        NSLayoutConstraint.activate([
            blurEffectView.topAnchor.constraint(equalTo: searchContainerView.topAnchor),
            blurEffectView.leadingAnchor.constraint(equalTo: searchContainerView.leadingAnchor),
            blurEffectView.trailingAnchor.constraint(equalTo: searchContainerView.trailingAnchor),
            blurEffectView.bottomAnchor.constraint(equalTo: searchContainerView.bottomAnchor)
        ])
        
        // Search bar with transparent styling
        searchBar = UISearchBar()
        searchBar.delegate = self
        searchBar.placeholder = "Search audojis..."
        searchBar.searchBarStyle = .minimal
        searchBar.translatesAutoresizingMaskIntoConstraints = false
        searchBar.backgroundImage = UIImage()
        searchBar.isTranslucent = true
        
        // Add search bar to container (on top of blur view)
        searchContainerView.addSubview(searchBar)
        
        // Configure search bar text field styling after view is laid out
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let textField = self.searchBar.value(forKey: "searchField") as? UITextField else { return }
            
            // Make text field background very transparent or clear to show blur through
            textField.backgroundColor = UIColor.clear
            textField.textColor = .white
            textField.attributedPlaceholder = NSAttributedString(
                string: "Search audojis...",
                attributes: [.foregroundColor: UIColor.white.withAlphaComponent(0.7)]
            )
            if let leftView = textField.leftView as? UIImageView {
                leftView.tintColor = UIColor.white.withAlphaComponent(0.7)
            }
            if let clearButton = textField.value(forKey: "clearButton") as? UIButton {
                clearButton.tintColor = UIColor.white.withAlphaComponent(0.7)
            }
            // Remove border radius from text field since we want it to match container
            textField.layer.cornerRadius = 0
            textField.clipsToBounds = true
            textField.borderStyle = .none
            textField.layer.borderWidth = 0
            
            // Remove any background views from the search bar
            self.searchBar.subviews.forEach { subview in
                subview.backgroundColor = .clear
                subview.subviews.forEach { nestedSubview in
                    nestedSubview.backgroundColor = .clear
                    if let textField = nestedSubview as? UITextField {
                        textField.backgroundColor = .clear
                    }
                }
            }
        }
        
        // Collection view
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
        
        view.addSubview(searchContainerView)
        view.addSubview(collectionView)
        
        NSLayoutConstraint.activate([
            // Search container with liquid glass effect
            searchContainerView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 8),
            searchContainerView.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 12),
            searchContainerView.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -12),
            searchContainerView.heightAnchor.constraint(equalToConstant: 56),
            
            // Search bar inside container with padding to show rounded corners
            searchBar.topAnchor.constraint(equalTo: searchContainerView.topAnchor, constant: 8),
            searchBar.leadingAnchor.constraint(equalTo: searchContainerView.leadingAnchor, constant: 8),
            searchBar.trailingAnchor.constraint(equalTo: searchContainerView.trailingAnchor, constant: -8),
            searchBar.bottomAnchor.constraint(equalTo: searchContainerView.bottomAnchor, constant: -8),
            
            // Collection view below search container
            collectionView.topAnchor.constraint(equalTo: searchContainerView.bottomAnchor),
            collectionView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            collectionView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            collectionView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
    }
    
    private func loadInitialAudojis() {
        loadAudojis(search: nil, page: 1, append: false)
    }
    
    private func loadAudojis(search: String?, page: Int, append: Bool) {
        guard !isLoading else { return }
        
        isLoading = true
        
        APIService.shared.searchAudojis(search: search, page: page, limit: 50) { [weak self] result in
            DispatchQueue.main.async {
                self?.isLoading = false
                
                switch result {
                case .success(let response):
                    if append {
                        self?.audojis.append(contentsOf: response.data)
                    } else {
                        self?.audojis = response.data
                    }
                    
                    self?.currentPage = page
                    self?.hasMorePages = response.pagination.next != nil
                    self?.collectionView.reloadData()
                    
                case .failure(let error):
                    print("❌ [SearchViewController] Error loading audojis: \(error)")
                    switch error {
                    case .invalidURL:
                        print("❌ [SearchViewController] Invalid URL - check AppConstants.baseURL")
                    case .noData:
                        print("❌ [SearchViewController] No data received from server")
                    case .decodingError:
                        print("❌ [SearchViewController] JSON decoding error - response format mismatch")
                    case .unauthorized:
                        print("❌ [SearchViewController] Unauthorized - token issue")
                    case .networkError(let underlyingError):
                        print("❌ [SearchViewController] Network error: \(underlyingError.localizedDescription)")
                        if let urlError = underlyingError as? URLError {
                            print("❌ [SearchViewController] URLError code: \(urlError.code.rawValue)")
                        }
                    }
                    if !append {
                        self?.showErrorState()
                    }
                }
            }
        }
    }
    
    private func showErrorState() {
        let label = UILabel()
        label.text = "Failed to load audojis.\nPlease try again later."
        label.textAlignment = .center
        label.numberOfLines = 0
        label.textColor = .systemRed
        label.translatesAutoresizingMaskIntoConstraints = false
        
        view.subviews.forEach { if $0 is UILabel { $0.removeFromSuperview() } }
        view.addSubview(label)
        
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            label.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 32),
            label.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -32)
        ])
    }
    
    private func loadMoreIfNeeded() {
        guard !isLoading && hasMorePages else { return }
        let searchText = searchBar.text?.isEmpty == false ? searchBar.text : nil
        loadAudojis(search: searchText, page: currentPage + 1, append: true)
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

// MARK: - UISearchBarDelegate

extension SearchViewController: UISearchBarDelegate {
    func searchBar(_ searchBar: UISearchBar, textDidChange searchText: String) {
        // Cancel previous timer
        searchTimer?.invalidate()
        
        // Debounce search
        searchTimer = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: false) { [weak self] _ in
            let query = searchText.isEmpty ? nil : searchText
            self?.loadAudojis(search: query, page: 1, append: false)
        }
    }
    
    func searchBarSearchButtonClicked(_ searchBar: UISearchBar) {
        searchBar.resignFirstResponder()
        searchTimer?.invalidate()
        let query = searchBar.text?.isEmpty == false ? searchBar.text : nil
        loadAudojis(search: query, page: 1, append: false)
    }
}

// MARK: - UICollectionViewDataSource

extension SearchViewController: UICollectionViewDataSource {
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
        
        // Load more if near the end
        if indexPath.item >= audojis.count - 5 {
            loadMoreIfNeeded()
        }
        
        return cell
    }
}

// MARK: - UICollectionViewDelegate

extension SearchViewController: UICollectionViewDelegate {
    func collectionView(_ collectionView: UICollectionView, didSelectItemAt indexPath: IndexPath) {
        let audoji = audojis[indexPath.item]
        insertAudojiToConversation(audoji)
    }
}

// MARK: - UICollectionViewDelegateFlowLayout

extension SearchViewController: UICollectionViewDelegateFlowLayout {
    func collectionView(_ collectionView: UICollectionView, layout collectionViewLayout: UICollectionViewLayout, sizeForItemAt indexPath: IndexPath) -> CGSize {
        let width = collectionView.bounds.width - 12 // 6px padding on each side
        return CGSize(width: width, height: 96)
    }
}

// MARK: - AVAudioPlayerDelegate

extension SearchViewController: AVAudioPlayerDelegate {
    func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        if let index = currentlyPlayingIndex {
            currentlyPlayingIndex = nil
            collectionView.reloadItems(at: [IndexPath(item: index, section: 0)])
        }
    }
}

