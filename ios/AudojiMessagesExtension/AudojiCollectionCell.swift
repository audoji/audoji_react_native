import UIKit

class AudojiCollectionCell: UICollectionViewCell {
    static let identifier = "AudojiCollectionCell"
    
    // Theme colors matching React Native
    private struct Theme {
        static let primary100 = UIColor(red: 1.0, green: 0.4, blue: 0.32, alpha: 1.0) // #FF6652
        static let secondary100 = UIColor(red: 0.81, green: 0.45, blue: 1.0, alpha: 1.0) // #CE72FF
        static let backgroundCard = UIColor(red: 0.086, green: 0.086, blue: 0.094, alpha: 0.94) // rgba(22, 22, 24, 0.94)
        static let backgroundBorder = UIColor(white: 1.0, alpha: 0.14)
        static let textPrimary = UIColor(red: 0.95, green: 0.95, blue: 0.95, alpha: 1.0) // #F2F2F2
        static let textSecondary = UIColor(red: 0.74, green: 0.74, blue: 0.74, alpha: 1.0) // #BCBCBC
        static let textMuted = UIColor(red: 0.55, green: 0.55, blue: 0.55, alpha: 1.0) // #8C8C8C
        static let shadowColor = UIColor(red: 0.17, green: 0.17, blue: 0.17, alpha: 1.0) // #2B2B2B
    }
    
    private let playButtonContainer: UIView = {
        let view = UIView()
        view.layer.cornerRadius = 20
        view.clipsToBounds = true
        view.backgroundColor = .clear
        view.translatesAutoresizingMaskIntoConstraints = false
        return view
    }()
    
    private let playButton: UIButton = {
        let button = UIButton(type: .system)
        button.tintColor = .white
        button.translatesAutoresizingMaskIntoConstraints = false
        return button
    }()
    
    private lazy var gradientLayer: CAGradientLayer = {
        let gradient = CAGradientLayer()
        gradient.colors = [Theme.primary100.cgColor, Theme.secondary100.cgColor]
        gradient.startPoint = CGPoint(x: 0, y: 0)
        gradient.endPoint = CGPoint(x: 1, y: 0)
        gradient.cornerRadius = 20
        return gradient
    }()
    
    private let titleLabel: UILabel = {
        let label = UILabel()
        label.font = UIFont.systemFont(ofSize: 15, weight: .semibold)
        label.textColor = Theme.textPrimary
        label.numberOfLines = 1
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    private let artistLabel: UILabel = {
        let label = UILabel()
        label.font = UIFont.systemFont(ofSize: 13, weight: .regular)
        label.textColor = Theme.textSecondary
        label.numberOfLines = 1
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    private let lyricLabel: UILabel = {
        let label = UILabel()
        label.font = UIFont.italicSystemFont(ofSize: 11)
        label.textColor = Theme.textMuted
        label.numberOfLines = 1
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    private let moodBadge: UIView = {
        let view = UIView()
        view.backgroundColor = UIColor(red: 0.17, green: 0.17, blue: 0.17, alpha: 0.6)
        view.layer.cornerRadius = 10
        view.isHidden = true
        view.translatesAutoresizingMaskIntoConstraints = false
        return view
    }()
    
    private let moodLabel: UILabel = {
        let label = UILabel()
        label.font = UIFont.systemFont(ofSize: 9, weight: .semibold)
        label.textColor = .white
        label.textAlignment = .center
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    private let coverImageView: UIImageView = {
        let imageView = UIImageView()
        imageView.contentMode = .scaleAspectFill
        imageView.clipsToBounds = true
        imageView.layer.cornerRadius = 10
        imageView.backgroundColor = UIColor(red: 0.086, green: 0.086, blue: 0.094, alpha: 1.0)
        imageView.translatesAutoresizingMaskIntoConstraints = false
        return imageView
    }()
    
    private let placeholderImageView: UIImageView = {
        let imageView = UIImageView()
        imageView.image = UIImage(systemName: "music.note")
        imageView.tintColor = Theme.textMuted
        imageView.contentMode = .scaleAspectFit
        imageView.translatesAutoresizingMaskIntoConstraints = false
        return imageView
    }()
    
    var playButtonAction: (() -> Void)?
    
    override init(frame: CGRect) {
        super.init(frame: frame)
        setupUI()
    }
    
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    private func setupUI() {
        contentView.backgroundColor = Theme.backgroundCard
        contentView.layer.cornerRadius = 12
        contentView.layer.borderWidth = 1
        contentView.layer.borderColor = Theme.backgroundBorder.cgColor
        
        // Shadow
        contentView.layer.shadowColor = Theme.shadowColor.cgColor
        contentView.layer.shadowOffset = CGSize(width: 0, height: 2)
        contentView.layer.shadowOpacity = 0.25
        contentView.layer.shadowRadius = 3
        contentView.layer.masksToBounds = false
        
        // Setup gradient for play button - add it to the container
        playButtonContainer.layer.insertSublayer(gradientLayer, at: 0)
        
        // Add subviews
        playButtonContainer.addSubview(playButton)
        moodBadge.addSubview(moodLabel)
        coverImageView.addSubview(placeholderImageView)
        
        contentView.addSubview(playButtonContainer)
        contentView.addSubview(titleLabel)
        contentView.addSubview(artistLabel)
        contentView.addSubview(lyricLabel)
        contentView.addSubview(moodBadge)
        contentView.addSubview(coverImageView)
        
        NSLayoutConstraint.activate([
            // Play button container (left)
            playButtonContainer.leadingAnchor.constraint(equalTo: contentView.leadingAnchor, constant: 12),
            playButtonContainer.topAnchor.constraint(greaterThanOrEqualTo: contentView.topAnchor, constant: 12),
            playButtonContainer.bottomAnchor.constraint(lessThanOrEqualTo: contentView.bottomAnchor, constant: -12),
            playButtonContainer.centerYAnchor.constraint(equalTo: contentView.centerYAnchor),
            playButtonContainer.widthAnchor.constraint(equalToConstant: 40),
            playButtonContainer.heightAnchor.constraint(equalToConstant: 40),
            
            // Play button inside container
            playButton.centerXAnchor.constraint(equalTo: playButtonContainer.centerXAnchor),
            playButton.centerYAnchor.constraint(equalTo: playButtonContainer.centerYAnchor),
            playButton.widthAnchor.constraint(equalToConstant: 18),
            playButton.heightAnchor.constraint(equalToConstant: 18),
            
            // Content (middle)
            titleLabel.leadingAnchor.constraint(equalTo: playButtonContainer.trailingAnchor, constant: 12),
            titleLabel.topAnchor.constraint(equalTo: contentView.topAnchor, constant: 12),
            titleLabel.trailingAnchor.constraint(lessThanOrEqualTo: coverImageView.leadingAnchor, constant: -8),
            titleLabel.bottomAnchor.constraint(lessThanOrEqualTo: contentView.bottomAnchor, constant: -12),
            
            artistLabel.leadingAnchor.constraint(equalTo: titleLabel.leadingAnchor),
            artistLabel.topAnchor.constraint(equalTo: titleLabel.bottomAnchor, constant: 2),
            artistLabel.trailingAnchor.constraint(equalTo: titleLabel.trailingAnchor),
            
            lyricLabel.leadingAnchor.constraint(equalTo: titleLabel.leadingAnchor),
            lyricLabel.topAnchor.constraint(equalTo: artistLabel.bottomAnchor, constant: 2),
            lyricLabel.trailingAnchor.constraint(equalTo: titleLabel.trailingAnchor),
            
            moodBadge.leadingAnchor.constraint(equalTo: titleLabel.leadingAnchor),
            moodBadge.topAnchor.constraint(equalTo: lyricLabel.bottomAnchor, constant: 2),
            moodBadge.heightAnchor.constraint(equalToConstant: 16),
            
            moodLabel.topAnchor.constraint(equalTo: moodBadge.topAnchor, constant: 3),
            moodLabel.leadingAnchor.constraint(equalTo: moodBadge.leadingAnchor, constant: 8),
            moodLabel.trailingAnchor.constraint(equalTo: moodBadge.trailingAnchor, constant: -8),
            moodLabel.bottomAnchor.constraint(equalTo: moodBadge.bottomAnchor, constant: -3),
            
            // Cover image (right)
            coverImageView.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -8),
            coverImageView.topAnchor.constraint(greaterThanOrEqualTo: contentView.topAnchor, constant: 12),
            coverImageView.bottomAnchor.constraint(lessThanOrEqualTo: contentView.bottomAnchor, constant: -12),
            coverImageView.centerYAnchor.constraint(equalTo: contentView.centerYAnchor),
            coverImageView.widthAnchor.constraint(equalToConstant: 72),
            coverImageView.heightAnchor.constraint(equalToConstant: 72),
            
            placeholderImageView.centerXAnchor.constraint(equalTo: coverImageView.centerXAnchor),
            placeholderImageView.centerYAnchor.constraint(equalTo: coverImageView.centerYAnchor),
            placeholderImageView.widthAnchor.constraint(equalToConstant: 24),
            placeholderImageView.heightAnchor.constraint(equalToConstant: 24)
        ])
        
        playButton.addTarget(self, action: #selector(playButtonTapped), for: .touchUpInside)
    }
    
    override func layoutSubviews() {
        super.layoutSubviews()
        // Always ensure gradient layer frame matches container bounds
        // This is critical to prevent the gradient from disappearing
        gradientLayer.frame = playButtonContainer.bounds
    }
    
    func configure(with audoji: Audoji, isPlaying: Bool = false) {
        // Title
        titleLabel.text = audoji.title ?? "Audoji"
        
        // Artist
        if let artist = audoji.artist, !artist.isEmpty {
            artistLabel.text = artist
            artistLabel.isHidden = false
        } else {
            artistLabel.isHidden = true
        }
        
        // Lyric
        if let lyric = audoji.lyric, !lyric.isEmpty {
            lyricLabel.text = "\"\(lyric)\""
            lyricLabel.isHidden = false
        } else {
            lyricLabel.isHidden = true
        }
        
        // Mood badge
        if let moods = audoji.mood, !moods.isEmpty, let firstMood = moods.first, !firstMood.trimmingCharacters(in: .whitespaces).isEmpty {
            moodLabel.text = firstMood.uppercased()
            moodBadge.isHidden = false
        } else {
            moodBadge.isHidden = true
        }
        
        // Play button icon
        let iconName = isPlaying ? "pause.fill" : "play.fill"
        playButton.setImage(UIImage(systemName: iconName), for: .normal)
        
        // Ensure gradient is always present and properly sized
        // This prevents it from disappearing when the button image changes
        if gradientLayer.superlayer == nil {
            playButtonContainer.layer.insertSublayer(gradientLayer, at: 0)
        }
        gradientLayer.frame = playButtonContainer.bounds
        
        // Cover image
        if let coverImageUrl = audoji.coverImage, !coverImageUrl.isEmpty {
            let imageURLString: String
            if coverImageUrl.hasPrefix("http") {
                imageURLString = coverImageUrl
            } else {
                // Construct S3 URL if needed
                imageURLString = "https://audojistore.s3.us-east-1.amazonaws.com/\(coverImageUrl)"
            }
            
            if let url = URL(string: imageURLString) {
                placeholderImageView.isHidden = true
                loadImage(from: url)
            } else {
                placeholderImageView.isHidden = false
                coverImageView.image = nil
            }
        } else {
            placeholderImageView.isHidden = false
            coverImageView.image = nil
        }
    }
    
    private func loadImage(from url: URL) {
        URLSession.shared.dataTask(with: url) { [weak self] data, response, error in
            guard let data = data, error == nil,
                  let image = UIImage(data: data) else {
                DispatchQueue.main.async {
                    self?.placeholderImageView.isHidden = false
                }
                return
            }
            
            DispatchQueue.main.async {
                self?.coverImageView.image = image
                self?.placeholderImageView.isHidden = true
            }
        }.resume()
    }
    
    @objc private func playButtonTapped() {
        playButtonAction?()
    }
    
    override func prepareForReuse() {
        super.prepareForReuse()
        titleLabel.text = nil
        artistLabel.text = nil
        lyricLabel.text = nil
        moodBadge.isHidden = true
        playButton.setImage(UIImage(systemName: "play.fill"), for: .normal)
        coverImageView.image = nil
        placeholderImageView.isHidden = false
        playButtonAction = nil
        
        // Ensure gradient is still present after reuse
        // This is critical - the gradient can be removed during cell reuse
        if gradientLayer.superlayer == nil {
            playButtonContainer.layer.insertSublayer(gradientLayer, at: 0)
        }
        gradientLayer.frame = playButtonContainer.bounds
    }
}

