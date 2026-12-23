import type { SupportedLanguage } from "@/types";

export interface EditorialDictionary {
  breaking: string;
  latestNews: string;
  trendingStories: string;
  newsWire: string;
  national: string;
  politics: string;
  international: string;
  businessEconomy: string;
  technology: string;
  sports: string;
  entertainment: string;
  opinionEditorial: string;
  videoNews: string;
  relatedStories: string;
  viewAll: string;
  allUpdates: string;
  readStory: string;
  searchPlaceholder: string;
  searchTitle: string;
  commentsTitle: string;
  leaveComment: string;
  readInOtherLanguage: string;
  home: string;
}

const EN_DICT: EditorialDictionary = {
  breaking: "Breaking",
  latestNews: "Latest News",
  trendingStories: "Trending Stories",
  newsWire: "News Wire",
  national: "National",
  politics: "Politics",
  international: "International",
  businessEconomy: "Business & Economy",
  technology: "Technology",
  sports: "Sports",
  entertainment: "Entertainment",
  opinionEditorial: "Opinion & Editorial",
  videoNews: "Video News",
  relatedStories: "Related Stories",
  viewAll: "View all",
  allUpdates: "All updates",
  readStory: "Read story",
  searchPlaceholder: "Search news, topics, authors...",
  searchTitle: "Search Simapari",
  commentsTitle: "Reader Comments",
  leaveComment: "Leave a Comment",
  readInOtherLanguage: "नेपालीमा पढ्नुहोस्",
  home: "Home",
};

const NE_DICT: EditorialDictionary = {
  breaking: "ताजा खबर",
  latestNews: "ताजा समाचार",
  trendingStories: "लोकप्रिय समाचार",
  newsWire: "समाचार अपडेट",
  national: "राष्ट्रिय",
  politics: "राजनीति",
  international: "अन्तर्राष्ट्रिय",
  businessEconomy: "अर्थ तथा वाणिज्य",
  technology: "सूचना प्रविधि",
  sports: "खेलकुद",
  entertainment: "मनोरञ्जन",
  opinionEditorial: "विचार / सम्पादकीय",
  videoNews: "भिडियो समाचार",
  relatedStories: "सम्बन्धित समाचार",
  viewAll: "सबै हेर्नुहोस्",
  allUpdates: "सबै समाचार",
  readStory: "पुरा पढ्नुहोस्",
  searchPlaceholder: "समाचार, विषय वा लेखक खोज्नुहोस्...",
  searchTitle: "सीमापारि खोज",
  commentsTitle: "पाठक प्रतिक्रिया",
  leaveComment: "प्रतिक्रिया दिनुहोस्",
  readInOtherLanguage: "Read in English",
  home: "गृहपृष्ठ",
};

export function getEditorialDictionary(
  language: SupportedLanguage
): EditorialDictionary {
  return language === "ne" ? NE_DICT : EN_DICT;
}
