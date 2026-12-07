import { existsSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose, { Schema } from "mongoose";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (existsSync(envLocalPath)) {
  process.loadEnvFile(envLocalPath);
}

const mongodbUri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "simapari";

if (!mongodbUri) {
  console.error("Missing MONGODB_URI in environment or .env.local");
  process.exit(1);
}

const CategorySchema = new Schema(
  {
    name: String,
    nameNe: String,
    slug: { type: String, unique: true },
    description: String,
    order: Number,
    showInNav: Boolean,
    isActive: Boolean,
  },
  { timestamps: true }
);

const AuthorSchema = new Schema(
  {
    name: String,
    slug: { type: String, unique: true },
    roleTitle: String,
    bio: String,
    email: String,
    isActive: Boolean,
  },
  { timestamps: true }
);

const TagSchema = new Schema(
  {
    name: String,
    slug: { type: String, unique: true },
    description: String,
  },
  { timestamps: true }
);

const ArticleSchema = new Schema(
  {
    title: String,
    slug: { type: String, unique: true },
    subtitle: String,
    excerpt: String,
    content: Schema.Types.Mixed,
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
    author: { type: Schema.Types.ObjectId, ref: "Author" },
    status: String,
    featured: Boolean,
    breakingNews: Boolean,
    isOpinion: Boolean,
    isVideo: Boolean,
    videoDuration: String,
    publishedAt: Date,
    views: Number,
    readingTimeMinutes: Number,
    language: String,
  },
  { timestamps: true }
);

const UserSchema = new Schema(
  {
    name: String,
    email: { type: String, unique: true },
    passwordHash: String,
    role: String,
    isActive: Boolean,
    authorProfile: { type: Schema.Types.ObjectId, ref: "Author", default: null },
  },
  { timestamps: true }
);

function buildTipTapDoc(paragraphs: string[]) {
  return {
    type: "doc",
    content: [
      ...paragraphs.map((text) => ({
        type: "paragraph",
        content: [{ type: "text", text }],
      })),
      {
        type: "blockquote",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Independent reporting and verified public data remain the cornerstone of credible civic journalism.",
              },
            ],
          },
        ],
      },
    ],
  };
}

async function main() {
  await mongoose.connect(mongodbUri as string, { dbName });

  const Category =
    mongoose.models.Category || mongoose.model("Category", CategorySchema);
  const Author = mongoose.models.Author || mongoose.model("Author", AuthorSchema);
  const Tag = mongoose.models.Tag || mongoose.model("Tag", TagSchema);
  const Article =
    mongoose.models.Article || mongoose.model("Article", ArticleSchema);

  const categoriesData = [
    { name: "National", nameNe: "राष्ट्रिय", slug: "national", description: "National governance, society, and regional developments across Nepal.", order: 1, showInNav: true, isActive: true },
    { name: "Politics", nameNe: "राजनीति", slug: "politics", description: "Parliamentary affairs, policy debates, and political reporting.", order: 2, showInNav: true, isActive: true },
    { name: "International", nameNe: "अन्तर्राष्ट्रिय", slug: "international", description: "South Asia, diplomacy, and global affairs.", order: 3, showInNav: true, isActive: true },
    { name: "Business", nameNe: "अर्थतन्त्र", slug: "business", description: "Markets, banking, trade, and economic policy.", order: 4, showInNav: true, isActive: true },
    { name: "Technology", nameNe: "प्रविधि", slug: "technology", description: "Digital infrastructure, startups, and innovation.", order: 5, showInNav: true, isActive: true },
    { name: "Sports", nameNe: "खेलकुद", slug: "sports", description: "Cricket, football, athletics, and national tournaments.", order: 6, showInNav: true, isActive: true },
    { name: "Entertainment", nameNe: "मनोरञ्जन", slug: "entertainment", description: "Cinema, arts, literature, and cultural life.", order: 7, showInNav: true, isActive: true },
    { name: "Opinion", nameNe: "विचार", slug: "opinion", description: "Editorials, analysis, and guest columns.", order: 8, showInNav: true, isActive: true },
  ];

  const categoryMap = new Map<string, mongoose.Types.ObjectId>();
  for (const cat of categoriesData) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, returnDocument: "after" }
    );
    categoryMap.set(cat.slug, doc._id);
  }

  const authorsData = [
    {
      name: "Aarav Adhikari",
      slug: "aarav-adhikari",
      roleTitle: "Chief Political Correspondent",
      bio: "Covers federal parliament, constitutional affairs, and public administration from Kathmandu.",
      email: "aarav@simapari.com",
      isActive: true,
    },
    {
      name: "प्रिया श्रेष्ठ",
      slug: "priya-shrestha",
      roleTitle: "Senior Economics Editor",
      bio: "अर्थतन्त्र, बैंकिङ प्रणाली, ऊर्जा र सीमापार व्यापार नीतिमा कलम चलाउँछिन्।",
      email: "priya@simapari.com",
      isActive: true,
    },
    {
      name: "Suman Koirala",
      slug: "suman-koirala",
      roleTitle: "Opinion Columnist",
      bio: "Writes weekly commentary on civic institutions, South Asian diplomacy, and municipal governance.",
      email: "suman@simapari.com",
      isActive: true,
    },
  ];

  const authorMap = new Map<string, mongoose.Types.ObjectId>();
  for (const author of authorsData) {
    const doc = await Author.findOneAndUpdate(
      { slug: author.slug },
      { $set: author },
      { upsert: true, returnDocument: "after" }
    );
    authorMap.set(author.slug, doc._id);
  }

  const tagsData = [
    { name: "Parliament", slug: "parliament", description: "Federal parliamentary sessions and legislation." },
    { name: "Economy", slug: "economy", description: "Macroeconomic policy, trade, and finance." },
    { name: "Digital Nepal", slug: "digital-nepal", description: "Technology and digital public infrastructure." },
    { name: "Energy", slug: "energy", description: "Hydropower and cross-border transmission." },
  ];

  const tagMap = new Map<string, mongoose.Types.ObjectId>();
  for (const tag of tagsData) {
    const doc = await Tag.findOneAndUpdate(
      { slug: tag.slug },
      { $set: tag },
      { upsert: true, returnDocument: "after" }
    );
    tagMap.set(tag.slug, doc._id);
  }

  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000);

  const articlesData = [
    {
      title: "Cross-border energy corridor reaches key transmission milestone across eastern Nepal",
      slug: "cross-border-energy-corridor-milestone",
      subtitle: "Grid synchronization tests begin ahead of dry-season power exchange agreements, promising stronger regional stability.",
      excerpt: "Grid synchronization tests begin ahead of dry-season power exchange agreements, promising stronger regional stability.",
      category: categoryMap.get("national"),
      tags: [tagMap.get("energy"), tagMap.get("economy")],
      author: authorMap.get("aarav-adhikari"),
      status: "published",
      featured: true,
      breakingNews: true,
      isOpinion: false,
      isVideo: true,
      videoDuration: "04:32",
      publishedAt: hoursAgo(1),
      views: 1840,
      readingTimeMinutes: 5,
      language: "en",
      content: buildTipTapDoc([
        "Engineers completed high-voltage substation commissioning along the eastern cross-border corridor this morning, clearing a critical technical hurdle ahead of regional power exchange.",
        "Officials from the national electricity authority stated that synchronized grid operations will reduce transmission losses and improve dry-season reliability for industrial corridors.",
      ]),
    },
    {
      title: "संसदीय समितिद्वारा सूचना प्रविधि तथा डिजिटल सेवा विधेयकमा संशोधन प्रस्ताव पारित",
      slug: "parliamentary-committee-it-bill",
      subtitle: "डेटा सुरक्षा र स्थानीय प्रविधि स्टार्टअप प्रवर्द्धनका प्रावधान थपिए।",
      excerpt: "डेटा सुरक्षा र स्थानीय प्रविधि स्टार्टअप प्रवर्द्धनका प्रावधान थपिए।",
      category: categoryMap.get("politics"),
      tags: [tagMap.get("parliament"), tagMap.get("digital-nepal")],
      author: authorMap.get("priya-shrestha"),
      status: "published",
      featured: true,
      breakingNews: true,
      isOpinion: false,
      isVideo: false,
      publishedAt: hoursAgo(2),
      views: 1520,
      readingTimeMinutes: 4,
      language: "ne",
      content: buildTipTapDoc([
        "संघीय संसदको विकास तथा प्रविधि समितिले लामो छलफलपछि सूचना प्रविधि तथा डिजिटल सेवा विधेयकमा परिमार्जन सहितको प्रतिवेदन पारित गरेको छ।",
        "संशोधित मस्यौदामा नागरिकको व्यक्तिगत डेटा संरक्षण, डिजिटल भुक्तानीको पारदर्शिता र स्वदेशी सफ्टवेयर कम्पनीलाई प्रोत्साहन दिने स्पष्ट व्यवस्था समेटिएको छ।",
      ]),
    },
    {
      title: "Export-oriented agro-processing hubs see 18% investment surge in Terai districts",
      slug: "agro-processing-investment-surge",
      subtitle: "Cold-chain logistics upgrades and streamlined customs clearance lift regional manufacturing output.",
      excerpt: "Cold-chain logistics upgrades and streamlined customs clearance lift regional manufacturing output.",
      category: categoryMap.get("business"),
      tags: [tagMap.get("economy")],
      author: authorMap.get("priya-shrestha"),
      status: "published",
      featured: true,
      breakingNews: false,
      isOpinion: false,
      isVideo: false,
      publishedAt: hoursAgo(4),
      views: 1190,
      readingTimeMinutes: 6,
      language: "en",
      content: buildTipTapDoc([
        "Private industrialists and agricultural cooperatives across Morang, Sunsari, and Rupandehi have expanded value-added processing capacity over the past two quarters.",
        "Economists note that modernizing customs checkpoints and cold-storage logistics is helping regional exporters capture higher margins.",
      ]),
    },
    {
      title: "South Asian trade ministers convene on regional transit corridors and customs digitization",
      slug: "south-asian-trade-ministers-transit",
      subtitle: "Joint working groups agree to harmonize electronic cargo manifests across major border crossings.",
      excerpt: "Joint working groups agree to harmonize electronic cargo manifests across major border crossings.",
      category: categoryMap.get("international"),
      tags: [tagMap.get("economy")],
      author: authorMap.get("aarav-adhikari"),
      status: "published",
      featured: true,
      breakingNews: false,
      isOpinion: false,
      isVideo: false,
      publishedAt: hoursAgo(6),
      views: 940,
      readingTimeMinutes: 4,
      language: "en",
      content: buildTipTapDoc([
        "Trade delegations highlighted paperless border clearance as an immediate priority to cut transit delays for landlocked economies.",
        "Pilot electronic data interchange systems are scheduled to roll out across three priority freight corridors next quarter.",
      ]),
    },
    {
      title: "Local engineering teams deploy solar-powered micro-grids in remote Karnali valleys",
      slug: "karnali-solar-micro-grids",
      subtitle: "Community cooperatives manage tariff collection and preventive maintenance across 14 mountain wards.",
      excerpt: "Community cooperatives manage tariff collection and preventive maintenance across 14 mountain wards.",
      category: categoryMap.get("technology"),
      tags: [tagMap.get("energy"), tagMap.get("digital-nepal")],
      author: authorMap.get("aarav-adhikari"),
      status: "published",
      featured: false,
      breakingNews: false,
      isOpinion: false,
      isVideo: true,
      videoDuration: "05:10",
      publishedAt: hoursAgo(8),
      views: 870,
      readingTimeMinutes: 4,
      language: "en",
      content: buildTipTapDoc([
        "Smart battery inverters and remote telemetry dashboards now allow rural technicians to monitor micro-grid loads via low-bandwidth cellular links.",
        "Local schools and primary health posts report uninterrupted daytime electricity for diagnostic equipment.",
      ]),
    },
    {
      title: "राष्ट्रिय क्रिकेट टोलीको बन्द प्रशिक्षण पोखरा र कीर्तिपुरमा सुरु",
      slug: "national-cricket-camp-begins",
      subtitle: "आगामी अन्तर्राष्ट्रिय शृङ्खलाको तयारीका लागि २४ खेलाडी सहभागी।",
      excerpt: "आगामी अन्तर्राष्ट्रिय शृङ्खलाको तयारीका लागि २४ खेलाडी सहभागी।",
      category: categoryMap.get("sports"),
      tags: [],
      author: authorMap.get("aarav-adhikari"),
      status: "published",
      featured: false,
      breakingNews: false,
      isOpinion: false,
      isVideo: true,
      videoDuration: "03:45",
      publishedAt: hoursAgo(10),
      views: 1340,
      readingTimeMinutes: 3,
      language: "ne",
      content: buildTipTapDoc([
        "नेपाल क्रिकेट संघको प्राविधिक टोलीले फिटनेस परीक्षण र अभ्यास खेलसहितको दुई साते बन्द प्रशिक्षण तालिका सार्वजनिक गरेको छ।",
        "युवा बलर र मध्यक्रमका ब्याटरहरूलाई विशेष अभ्यास सत्रमा सहभागी गराइएको छ।",
      ]),
    },
    {
      title: "Independent Nepali cinema draws strong audience turnout at Kathmandu winter festival",
      slug: "independent-nepali-cinema-festival",
      subtitle: "Regional storytellers showcase restored archival reels and contemporary documentaries.",
      excerpt: "Regional storytellers showcase restored archival reels and contemporary documentaries.",
      category: categoryMap.get("entertainment"),
      tags: [],
      author: authorMap.get("suman-koirala"),
      status: "published",
      featured: false,
      breakingNews: false,
      isOpinion: false,
      isVideo: false,
      publishedAt: hoursAgo(12),
      views: 610,
      readingTimeMinutes: 4,
      language: "en",
      content: buildTipTapDoc([
        "Packed auditoriums across Patan and Kathmandu underscored growing audience appetite for grounded regional filmmaking.",
        "Festival organizers also hosted panels on independent distribution and digital preservation.",
      ]),
    },
    {
      title: "Why municipal fiscal transparency determines the future of local governance",
      slug: "municipal-fiscal-transparency-opinion",
      subtitle: "Open procurement portals and citizen audits remain the strongest safeguard for public trust.",
      excerpt: "Open procurement portals and citizen audits remain the strongest safeguard for public trust.",
      category: categoryMap.get("opinion"),
      tags: [tagMap.get("parliament")],
      author: authorMap.get("suman-koirala"),
      status: "published",
      featured: false,
      breakingNews: false,
      isOpinion: true,
      isVideo: false,
      publishedAt: hoursAgo(14),
      views: 780,
      readingTimeMinutes: 6,
      language: "en",
      content: buildTipTapDoc([
        "Decentralization succeeds only when citizens can trace every rupee allocated to local infrastructure and public schooling.",
        "Publishing machine-readable budgets alongside plain-language summaries should become standard municipal practice.",
      ]),
    },
    {
      title: "सीमापार पत्रकारिता र डिजिटल युगमा विश्वसनीयताको प्रश्न",
      slug: "digital-journalism-credibility-opinion",
      subtitle: "द्रुत समाचारको प्रतिस्पर्धामा तथ्यपरक र सन्तुलित सम्पादन अनिवार्य बन्दै गएको छ।",
      excerpt: "द्रुत समाचारको प्रतिस्पर्धामा तथ्यपरक र सन्तुलित सम्पादन अनिवार्य बन्दै गएको छ।",
      category: categoryMap.get("opinion"),
      tags: [tagMap.get("digital-nepal")],
      author: authorMap.get("priya-shrestha"),
      status: "published",
      featured: false,
      breakingNews: false,
      isOpinion: true,
      isVideo: false,
      publishedAt: hoursAgo(18),
      views: 690,
      readingTimeMinutes: 5,
      language: "ne",
      content: buildTipTapDoc([
        "सामाजिक सञ्जालको तीव्र प्रसारका बीच समाचार कक्षको जिम्मेवारी झन् गम्भीर बनेको छ।",
        "पाठकले छिटो मात्र होइन, प्रमाणित र सन्दर्भसहितको समाचार खोज्ने भएकाले सम्पादकीय अनुशासन नै दीर्घकालीन पूँजी हो।",
      ]),
    },
  ];

  for (const item of articlesData) {
    await Article.findOneAndUpdate(
      { slug: item.slug },
      { $set: item },
      { upsert: true, returnDocument: "after" }
    );
  }

  const User = mongoose.models.User || mongoose.model("User", UserSchema);
  const seedAccounts = [
    {
      name: "Simapari Super Admin",
      email: process.env.SEED_ADMIN_EMAIL || "admin@simapari.com",
      password: process.env.SEED_ADMIN_PASSWORD || "SimapariAdmin#2026",
      role: "SUPER_ADMIN",
      authorProfile: null,
    },
    {
      name: "Chief Desk Editor",
      email: "editor@simapari.com",
      password: "SimapariEditor#2026",
      role: "EDITOR",
      authorProfile: null,
    },
    {
      name: "Aarav Adhikari",
      email: "journalist@simapari.com",
      password: "SimapariReporter#2026",
      role: "JOURNALIST",
      authorProfile: authorMap.get("aarav-adhikari") ?? null,
    },
  ];

  for (const acc of seedAccounts) {
    const passwordHash = await bcrypt.hash(acc.password, 12);
    await User.findOneAndUpdate(
      { email: acc.email },
      {
        $setOnInsert: {
          name: acc.name,
          email: acc.email,
          passwordHash,
          role: acc.role,
          isActive: true,
          authorProfile: acc.authorProfile,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
  }

  console.log(
    `Seeded ${categoriesData.length} categories, ${authorsData.length} authors, ${tagsData.length} tags, ${articlesData.length} articles, and ${seedAccounts.length} CMS accounts into "${dbName}".`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
