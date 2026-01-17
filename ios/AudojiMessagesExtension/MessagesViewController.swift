//
//  MessagesViewController.swift
//  Audoji Keyboard
//
//  Created by Taoheed Ogundeyi on 13/03/2024.
//

import UIKit
import Messages
import AVFAudio
//import DropDown


class MessagesViewController: MSMessagesAppViewController, UITableViewDelegate, UISearchBarDelegate {
    
    var audojiArray: [ReformatAudojiUpdate] = []
    
    var activeAudoji:Int?
    
//    let dropDown = DropDown()
    
    var nextPage = "";
    
    var previousSelectedIndexPath: Int?
    
    let moods = ["All Audojis","Hello","Goodbye","Yes","No","I'm good","Thank You","Sorry","Love You","Miss You","I Don't Know","Wanna Hang?","Hook-Up","Looking Good","BRB","On My Way","Party Time","OMG","Excited","Stressed Out","Mad","Sad","Who Cares","Where Are You?","Hungover","Break-Up"]
    
    var player: AVAudioPlayer = AVAudioPlayer()
    
    @IBOutlet weak var audojiListTableView: UITableView!
    
    
    @IBOutlet weak var searchAudojiTextField: UISearchBar!
    
    @IBOutlet weak var searchViewWrapper: UIView!
    
    
//    @IBOutlet weak var selectAudojiBtnLabel: UIButton!
//    
//    @IBOutlet weak var dropdownIcon: UIImageView!
//    
//    @IBOutlet weak var dropdownView: UIView!
    
    var activityIndicator: UIActivityIndicatorView!
    
    let refreshControl = UIRefreshControl()
    
    var isLoading = Bool()
    
    
    
    override func viewDidLoad() {
        super.viewDidLoad()
        print("🔵 AudojiMessagesExtension: viewDidLoad called")
        print("🔵 Extension display name: \(Bundle.main.object(forInfoDictionaryKey: "CFBundleDisplayName") as? String ?? "not set")")
        
        audojiListTableView.register(UINib(nibName: "AudojiKeyboardTableCell", bundle: nil), forCellReuseIdentifier: "audojiKeyboardCell")
        
        audojiListTableView.delegate = self
        audojiListTableView.dataSource = self
        searchAudojiTextField.delegate = self
                
        activityIndicator = UIActivityIndicatorView(style: .large)
        activityIndicator.hidesWhenStopped = true
        
        // Create a container view for the activity indicator to avoid zero dimension issues
        let footerView = UIView(frame: CGRect(x: 0, y: 0, width: view.bounds.width > 0 ? view.bounds.width : 320, height: 50))
        footerView.addSubview(activityIndicator)
        activityIndicator.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            activityIndicator.centerXAnchor.constraint(equalTo: footerView.centerXAnchor),
            activityIndicator.centerYAnchor.constraint(equalTo: footerView.centerYAnchor)
        ])
        
        audojiListTableView.tableFooterView = footerView
        
        // Don't fetch data in viewDidLoad - wait for willBecomeActive
        // fetchDataFromAPI()
        
        setupDismissKeyboardGesture()
        
        // Customize the search bar
        customizeSearchBar(searchAudojiTextField)
              
        
        searchAudojiTextField.placeholder = "Search"
        searchViewWrapper.layer.cornerRadius = 20.0
//        selectAudojiBtnLabel.setTitle("Browse By", for: .normal)
//        selectAudojiBtnLabel.titleLabel?.lineBreakMode = .byTruncatingTail
//        selectAudojiBtnLabel.titleLabel?.numberOfLines = 1
        
        
//        dropDown.dataSource = moods
//        
//        dropdownView.layer.cornerRadius = 20
//        selectAudojiBtnLabel.contentHorizontalAlignment = .left
//        
//        dropDown.anchorView = audojiListTableView
//        DropDown.appearance().backgroundColor = UIColor(named: "textFieldPlaceholderColor")
//        DropDown.appearance().selectionBackgroundColor = UIColor(named: "myPrimaryColor")!
//        DropDown.appearance().cellHeight = 56
//        DropDown.appearance().textFont = UIFont.systemFont(ofSize: 14)
//        DropDown.appearance().textColor = UIColor.white
//        DropDown.appearance().selectedTextColor = UIColor.white
//        dropDown.selectionAction = { [unowned self] (index: Int, item: String) in
//            
//           
//            if(item == "All Audojis"){
//                fetchDataFromAPI()
//                selectAudojiBtnLabel.setTitle("Browse By", for: .normal)
//                selectAudojiBtnLabel.setTitleColor(UIColor(named: "textFieldPlaceholderColor"), for: .normal)
//
//            }else{
//                selectAudojiBtnLabel.setTitle(item, for: .normal)
//                selectAudojiBtnLabel.setTitleColor(.white, for: .normal)
//                fetchDataFromAPI(search:item)
//            }
//            
//        }
        
        // Add refresh control
               if #available(iOS 10.0, *) {
                   audojiListTableView.refreshControl = refreshControl
               } else {
                   audojiListTableView.addSubview(refreshControl)
               }
               
               // Configure refresh control
               refreshControl.addTarget(self, action: #selector(refreshData(_:)), for: .valueChanged)
          
      
    }
    
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        
        // Ensure preferred content size is set after layout
        // This is critical for iMessage extensions to display properly
        if preferredContentSize.height <= 0 || preferredContentSize.width <= 0 {
            let width = max(view.bounds.width, 320)
            let height = max(view.bounds.height, 500)
            preferredContentSize = CGSize(width: width, height: height)
        }
        
        // Update activity indicator footer view size if needed
        if let footerView = audojiListTableView.tableFooterView {
            let newWidth = max(view.bounds.width, 320)
            if footerView.bounds.width != newWidth {
                footerView.frame = CGRect(x: 0, y: 0, width: newWidth, height: 50)
                audojiListTableView.tableFooterView = footerView
            }
        }
    }
    
    private func customizeSearchBar(_ searchBar: UISearchBar) {
        // Remove the default border by setting background and shadow images to empty images
               searchBar.setBackgroundImage(UIImage(), for: UIBarPosition.any, barMetrics: UIBarMetrics.default)
               searchBar.setSearchFieldBackgroundImage(UIImage(), for: .normal)
        
        // Customize the search text field
              if let searchTextField = searchBar.value(forKey: "searchField") as? UITextField {
                  // Remove left and right padding
                  let paddingView = UIView(frame: CGRect(x: 0, y: 0, width: 8, height: searchTextField.frame.height))
                  searchTextField.leftView = paddingView
                  searchTextField.rightView = paddingView
                  searchBar.searchTextField.textColor = .white
                  
                  // Customize the background color and corner radius
                  searchBar.searchTextField.backgroundColor = UIColor(red: 51/255, green: 51/255, blue: 51/255, alpha: 1)
                 searchTextField.layer.cornerRadius = 8.0
                  searchTextField.clipsToBounds = true
              }

    }
    
    
    @objc func refreshData(_ sender: Any) {
            // Perform data refresh here
            fetchData {
                // Update UI after data fetch
                DispatchQueue.main.async {
                    self.audojiListTableView.reloadData()
                    self.refreshControl.endRefreshing()
//                    self.selectAudojiBtnLabel.setTitle("Browse By", for: .normal)
//                    self.selectAudojiBtnLabel.setTitleColor(UIColor(named: "textFieldPlaceholderColor"), for: .normal)

                }
            }
        }
        
    // Helper method to simulate data fetch
    func fetchData(completion: @escaping () -> Void) {
        // Perform data fetch (e.g., fetch from API, database, etc.)
        // Upon completion, call the completion block
        DispatchQueue.global().asyncAfter(deadline: .now() + 2) {
            // Simulate data fetch completion
            self.fetchDataFromAPI()
            completion()
        }
    }
    
//    @IBAction func clickToSelectAudoji(_ sender: UIButton) {
//        dropDown.show()
//
//    }
    
    
    // MARK: - Conversation Handling
    
    override func willBecomeActive(with conversation: MSConversation) {
        // Called when the extension is about to move from the inactive to active state.
        // This will happen when the extension is about to present UI.
        
        print("🔵 AudojiMessagesExtension: willBecomeActive called")
        print("🔵 Extension bundle: \(Bundle.main.bundleIdentifier ?? "unknown")")
        print("🔵 View bounds: \(view.bounds)")
        
        // Use this method to configure the extension and restore previously stored state.
        
        // CRITICAL: Set preferred content size for iMessage extension
        // Without this, the view will have zero dimensions and won't display
        let width = view.bounds.width > 0 ? view.bounds.width : 320
        let height = view.bounds.height > 0 ? view.bounds.height : 500
        preferredContentSize = CGSize(width: width, height: height)
        print("🔵 Set preferredContentSize: \(preferredContentSize)")
        
        // Fetch data when extension becomes active (not in viewDidLoad)
        if audojiArray.isEmpty {
            fetchDataFromAPI()
        }
    }
    
    override func didResignActive(with conversation: MSConversation) {
        print("reasign active!!!")
        // Called when the extension is about to move from the active to inactive state.
        // This will happen when the user dismisses the extension, changes to a different
        // conversation or quits Messages.
        
        // Use this method to release shared resources, save user data, invalidate timers,
        // and store enough state information to restore your extension to its current state
        // in case it is terminated later.
    }
   
    override func didReceive(_ message: MSMessage, conversation: MSConversation) {
        // Called when a message arrives that was generated by another instance of this
        // extension on a remote device.
        
        // Use this method to trigger UI updates in response to the message.
    }
    
    override func didStartSending(_ message: MSMessage, conversation: MSConversation) {
        // Called when the user taps the send button.
    }
    
    override func didCancelSending(_ message: MSMessage, conversation: MSConversation) {
        // Called when the user deletes the message without sending it.
    
        // Use this to clean up state related to the deleted message.
    }
    
    override func willTransition(to presentationStyle: MSMessagesAppPresentationStyle) {
        // Called before the extension transitions to a new presentation style.
    
        // Use this method to prepare for the change in presentation style.
    }
    
    override func didTransition(to presentationStyle: MSMessagesAppPresentationStyle) {
        // Called after the extension transitions to a new presentation style.
    
        // Use this method to finalize any behaviors associated with the change in presentation style.
        
        // Update preferred content size after transition to ensure proper sizing
        if presentationStyle == .expanded {
            preferredContentSize = CGSize(width: view.bounds.width > 0 ? view.bounds.width : 320, 
                                         height: view.bounds.height > 0 ? view.bounds.height : 500)
        }
    }

    
    
    func setupDismissKeyboardGesture() {
            let tapGesture = UITapGestureRecognizer(target: self, action: #selector(dismissKeyboard))
            tapGesture.cancelsTouchesInView = false
            view.addGestureRecognizer(tapGesture)
        
       
        
        }
    
    
    @objc func dismissKeyboard() {
            view.endEditing(true)
        }
    

    func startLoading() {
         DispatchQueue.main.async {
             self.activityIndicator.startAnimating()
             // You might also want to disable user interaction
             // while loading to prevent any unwanted interaction
             // self.view.isUserInteractionEnabled = false
         }
     }
    
    func stopLoading() {
         DispatchQueue.main.async {
             self.activityIndicator.stopAnimating()
             // Re-enable user interaction once loading is finished
             // self.view.isUserInteractionEnabled = true
         }
     }
    
    func fetchDataFromAPI(search:String? = "") {
        startLoading()
        isLoading = true
        
        DispatchQueue.main.async {
                   self.audojiListTableView.reloadData()
               }
        
        var urlString = "\(AppConstants.baseURL)/audoji?limit=50"
        if let searchQuery = search, !searchQuery.isEmpty {
            urlString += "&search=\(searchQuery.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? searchQuery)"
        }
        
        guard let url = URL(string: urlString), !urlString.isEmpty else {
            print("⚠️ Invalid URL: \(urlString)")
            DispatchQueue.main.async {
                self.isLoading = false
                self.stopLoading()
            }
            return
        }
        
        URLSession.shared.dataTask(with: url) { data, response, error in
            
            guard let data = data else {
                // Handle empty data
                //                completion(YourError.emptyData)
                return
            }
            
            do {
                let decoder = JSONDecoder()
                let audojiResponse = try decoder.decode(AudojiResponse.self, from: data)
                
                let nextPageFromServer = (audojiResponse.data.pagination.next?.page != nil) ? "\(audojiResponse.data.pagination.next!.page!)" :""
                
        
                self.nextPage = nextPageFromServer
                
                let reformattedArray = audojiResponse.data.data.map { originalData in
                    ReformatAudojiUpdate(title: originalData.title, audojiUrl: originalData.audojiUrl, artist: originalData.artist, lyric: originalData.lyric, coverImage: originalData.coverImage, isPlaying: false, isFavourite: originalData.isFavourite ?? false, id: originalData.id)
                }
                
                self.audojiArray = reformattedArray
                DispatchQueue.main.sync {
                    self.isLoading = false
                    self.audojiListTableView.reloadData()
                    self.stopLoading()
                }
               
                // Completion handler with no error
            } catch {
                DispatchQueue.main.sync {
                    self.isLoading = false
                    self.audojiListTableView.reloadData()
                    self.stopLoading()
                }
                // Handle decoding error
            }
        }.resume()
    }
    
    func searchBar(_ searchBar: UISearchBar, textDidChange searchText: String) {
        if(searchBar.text?.count == 0){
          
            DispatchQueue.main.async {
                searchBar.resignFirstResponder()
            }
            fetchDataFromAPI()
        }

    }
    
    
    func searchBarSearchButtonClicked(_ searchBar: UISearchBar) {
        guard let query = searchBar.text, !query.isEmpty else { return }
        
       
        fetchDataFromAPI(search: query)
        searchBar.resignFirstResponder()
                
    }
    
    
    
    func loadMoreFromAPI(onLoadmore:String){
      
       
        guard !isLoading else { return }
             isLoading = true
          
             startLoading()
        
        var urlString = "\(AppConstants.baseURL)/audojis?limit=50&page=\(onLoadmore)"
        if let searchQuery = searchAudojiTextField.text, !searchQuery.isEmpty {
            urlString += "&search=\(searchQuery.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? searchQuery)"
        }
        
        let getNewUrl = urlString
        
             // Replace with your actual API endpoint URL
             let endpoint = getNewUrl
             
             guard let url = URL(string: endpoint) else {
                 print("Invalid URL")
                 return
             }
             
             URLSession.shared.dataTask(with: url) { [weak self] (data, response, error) in
                 guard let self = self else { return }
                 
                 defer {
                     DispatchQueue.main.async {
                         self.isLoading = false
                         self.stopLoading()
                     }
                 }
                 
                 if let error = error {
                     print("Error fetching data: \(error.localizedDescription)")
                     return
                 }
                 
                 guard let httpResponse = response as? HTTPURLResponse, httpResponse.statusCode == 200 else {
                     print("Invalid response")
                     return
                 }
                 
                 guard let data = data else {
                     print("No data received")
                     return
                 }
                 
                 do {
                                         let decoder = JSONDecoder()
                                         let audojiResponse = try decoder.decode(AudojiResponse.self, from: data)
                     
                                         let nextPageFromServer = (audojiResponse.data.pagination.next?.page != nil) ? "\(audojiResponse.data.pagination.next!.page!)" :""
                     
                   
                     
                                         self.nextPage = nextPageFromServer
                     
                     
                                             let reformattedArray = audojiResponse.data.data.map { originalData in
                                                 ReformatAudojiUpdate(title: originalData.title, audojiUrl: originalData.audojiUrl, artist: originalData.artist, lyric: originalData.lyric, coverImage: originalData.coverImage, isPlaying: false, isFavourite: originalData.isFavourite ?? false, id: originalData.id)
                                             }
                     
                     
                                         
                     
                     
                     
                     
                                                   DispatchQueue.main.sync {
                                                       
                                                       print("content>>>",reformattedArray)
                                                       self.audojiArray.append(contentsOf: reformattedArray)
//                                                       self.appendUniqueData(reformattedArray)
                                                       self.audojiListTableView.reloadData()
                                                       self.stopLoading()
                                                       self.isLoading = false
                     
                                                   }
                     
                 } catch {
                     print("Error decoding JSON: \(error.localizedDescription)")
                 }
             }.resume()
        
    }

    

}

extension UITableView {
func setEmptyView(title: String, message: String) {
// Ensure we have valid dimensions before creating the empty view
let width = max(self.bounds.size.width, 320)
let height = max(self.bounds.size.height, 200)
let emptyView = UIView(frame: CGRect(x: 0, y: 0, width: width, height: height))
let titleLabel = UILabel()
let messageLabel = UILabel()
titleLabel.translatesAutoresizingMaskIntoConstraints = false
messageLabel.translatesAutoresizingMaskIntoConstraints = false
titleLabel.textColor = UIColor.white
titleLabel.font = UIFont(name: "HelveticaNeue-Bold", size: 18)
messageLabel.textColor = UIColor.lightGray
messageLabel.font = UIFont(name: "HelveticaNeue-Regular", size: 17)
emptyView.addSubview(titleLabel)
emptyView.addSubview(messageLabel)
titleLabel.centerYAnchor.constraint(equalTo: emptyView.centerYAnchor).isActive = true
titleLabel.centerXAnchor.constraint(equalTo: emptyView.centerXAnchor).isActive = true
messageLabel.topAnchor.constraint(equalTo: titleLabel.bottomAnchor, constant: 20).isActive = true
messageLabel.leftAnchor.constraint(equalTo: emptyView.leftAnchor, constant: 20).isActive = true
messageLabel.rightAnchor.constraint(equalTo: emptyView.rightAnchor, constant: -20).isActive = true
titleLabel.text = title
messageLabel.text = message
messageLabel.numberOfLines = 0
messageLabel.textAlignment = .center
// The only tricky part is here:
self.backgroundView = emptyView
self.separatorStyle = .none
}
func restore() {
self.backgroundView = nil
self.separatorStyle = .singleLine
}
}


extension MessagesViewController:UITableViewDataSource,AVAudioPlayerDelegate{
    
    
    // UITableViewDelegate methods
    func scrollViewDidScroll(_ scrollView: UIScrollView) {
        let offsetY = scrollView.contentOffset.y
        let contentHeight = scrollView.contentSize.height
        let height = scrollView.frame.size.height
        
        if offsetY > contentHeight - height {
           
            loadMoreFromAPI(onLoadmore: nextPage)
        }
        
    }
    
    
    func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
        
        if audojiArray.count == 0 && !isLoading {
        tableView.setEmptyView(title: "No items to display", message: "Audoji will be in here.")
        }
        else {
        tableView.restore()
        }

        return audojiArray.count
    }
    
    
    
    func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
       
        let selectedAudoji = audojiArray[indexPath.row].id
        if let newText=URL(string: "\(AppConstants.siteUrl)/single-audoji?search=\(selectedAudoji)")?.absoluteString{
            DispatchQueue.main.async {
                self.activeConversation?.insertText(newText)
                self.requestPresentationStyle(.compact)
           }
           
        }
    }
    
    func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        let cell = tableView.dequeueReusableCell(withIdentifier: "audojiKeyboardCell", for: indexPath) as! AudojiKeyboardTableCell

        cell.title.text = audojiArray[indexPath.row].lyric
//        cell.subtitle.text = audojiArray[indexPath.row].title
//        cell.artistName.text = audojiArray[indexPath.row].lyric
        cell.playBtn.tag = indexPath.row
//        cell.audojiImage.layer.cornerRadius =  cell.audojiImage.frame.size.width / 2
//        cell.audojiImage.clipsToBounds = true
//        cell.audojiImage.contentMode = .scaleAspectFill
//        cell.audojiImage.widthAnchor.constraint(equalTo: cell.audojiImage.heightAnchor).isActive = true
//       

      
        cell.playBtn.addTarget(self, action: #selector(Buttonplay(_sender:)), for: .touchUpInside)
        if(audojiArray[indexPath.row].isPlaying && activeAudoji ==  indexPath.row){
            cell.playBtn.setImage(UIImage(named: "stop-icon"), for: .normal)
        }else{
            cell.playBtn.setImage(UIImage(named: "new-play-icon"), for: .normal)
        }
        
//        let imageUrlString = audojiArray[indexPath.row].coverImage
//        
//        // Convert the URL string to a URL object
//        if let imageUrl = URL(string: imageUrlString) {
//            // Create a URLSession object
//            let session = URLSession.shared
//            
//            
//            // Create a data task to download the image data from the URL
//            let task = session.dataTask(with: imageUrl) { (data, response, error) in
//                // Check for errors
//                if let error = error {
//                    DispatchQueue.main.async {
//                        cell.audojiImage.image = UIImage(named: "keyboard-music-icon")
//                    }
//                    return
//                }
//                
//                // Check if data is available and convert it to a UIImage object
//                if let data = data, let image = UIImage(data: data) {
//                    // Update the UI on the main thread
//                    DispatchQueue.main.async {
//                        // Set the image view's image to the downloaded image
//                        cell.audojiImage.image = image
//                    }
//                }
//            }
//            
//            // Start the data task
//            task.resume()
//        
//
//        }
             
        
        
        return cell
    }
    
//    @objc func ShareButton(_sender:UIButton){
//          let id = audojiArray[_sender.tag].id
//             // Create a URL to share
//              guard let url = URL(string: "https://audoji-frontend-staging.vercel.app/single-audoji?search=\(id)") else { return }
//              
//              // Create an activity view controller
//              let activityViewController = UIActivityViewController(activityItems: [url], applicationActivities: nil)
//              
//              // Present the activity view controller
//              present(activityViewController, animated: true, completion: nil)
//    }
    
    func playAudoji(sender:Int){
        let selectedBtn = sender
        
        activeAudoji = sender
        
//        audojiArray[selectedBtn].isPlaying = !audojiArray[selectedBtn].isPlaying
        
        if let previousIndexPath = previousSelectedIndexPath, previousIndexPath == sender {
            // Same cell selected twice
            self.player.stop()
            self.player.currentTime = 0
            
            audojiArray[selectedBtn].isPlaying = false
          
            previousSelectedIndexPath = -1
          
        } else {
            
            previousSelectedIndexPath = sender
            
            audojiArray[selectedBtn].isPlaying = true
            
            let urlstring = audojiArray[selectedBtn].audojiUrl
            
//            audojiArray[selectedBtn].isPlaying = true
            
            guard let url = URL(string: urlstring) else { return  }
            do{
                URLSession.shared.dataTask(with: url) { (data, response, error) in
                    // Error handling...
                    guard let audojiData = data else { return }
                    DispatchQueue.main.async {
                        self.player = try! AVAudioPlayer(data: audojiData)
                        self.player.delegate = self
                        if(self.audojiArray[selectedBtn].isPlaying == true){
                            
                            self.player.stop()
                            self.player.currentTime = 0
                            self.player.play()
                            
                        }else{
                            
                            self.player.stop()
                            self.player.currentTime = 0
                            
                        }
                    }
                }.resume()
            }
        }
        
        audojiListTableView.reloadData()

    }
    
    @objc func Buttonplay(_sender:UIButton){
        playAudoji(sender: _sender.tag)
    }
    
    func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        if flag == true {
            if let getActiveIndex = activeAudoji {
                audojiArray[getActiveIndex].isPlaying = false
                previousSelectedIndexPath = -1
                audojiListTableView.reloadRows(at: [IndexPath.init(row: getActiveIndex, section: 0)], with: .none)
            }
           
        }
   }
    
    
    
}





