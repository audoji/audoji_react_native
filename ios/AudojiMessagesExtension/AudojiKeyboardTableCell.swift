//
//  AudojiKeyboardTableCell.swift
//  Audoji Keyboard
//
//  Created by Taoheed Ogundeyi on 13/03/2024.
//

import UIKit

class AudojiKeyboardTableCell: UITableViewCell {
    
    @IBOutlet weak var title: UILabel!
    
//    @IBOutlet weak var subtitle: UILabel!
    
    @IBOutlet weak var playBtn: UIButton!
    
//    @IBOutlet weak var artistName: UILabel!
    
    
    override func awakeFromNib() {
        super.awakeFromNib()
        // Initialization code
    }

    override func setSelected(_ selected: Bool, animated: Bool) {
        super.setSelected(selected, animated: animated)

        // Configure the view for the selected state
    }
    
}
