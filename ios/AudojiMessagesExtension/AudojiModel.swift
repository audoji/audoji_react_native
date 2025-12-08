//
//  AudojiModel.swift
//  Audoji Keyboard
//
//  Created by Taoheed Ogundeyi on 13/03/2024.
//

import Foundation

// Response wrapper from backend
struct AudojiResponse: Codable {
    let status: String
    let code: Int
    let message: String
    let data: AudojiResponseData
}

// Inner data structure
struct AudojiResponseData: Codable {
    let data: [AudojiDatas]
    let count: Int
    let totalCount: Int
    let pagination: PaginationData
}

struct PaginationData: Codable {
    let next: NextData?
    let prev: PrevData?
}

struct NextData: Codable {
    let page: Int?
    let limit: Int
}

struct PrevData: Codable {
    let page: Int?
    let limit: Int
}

// Audoji data with camelCase fields (matching backend model)
struct AudojiDatas: Codable {
    let title: String
    let artist: String
    let audojiUrl: String  // camelCase
    let lyric: String
    let coverImage: String  // camelCase
    let id: String  // camelCase id instead of _id
    let isFavourite: Bool?
}

struct ReformatAudojiDatas: Codable {
    var title:String
    var audojiUrl:String
    let artist:String
    let lyric:String
    let coverImage:String
    var isPlaying:Bool
    var isFavourite:Bool
    var id:String
 
}

struct ReformatAudojiUpdate: Hashable {
    var title:String
    var audojiUrl:String
    let artist:String
    let lyric:String
    let coverImage:String
    var isPlaying:Bool
    var isFavourite:Bool
    var id:String
    
    func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }
    
    static func ==(lhs: ReformatAudojiUpdate, rhs: ReformatAudojiUpdate) -> Bool {
        return lhs.id == rhs.id
    }
}

struct AppConstants {
    static let baseURL = "http://localhost:3001/v1"
    static let siteUrl = "http://localhost:3000/"
}
