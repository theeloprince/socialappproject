const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const Group = require('../models/Group');
const Message = require('../models/Message');

const usersData = [
  { username: 'david_cohen', email: 'david@gmail.com', password: '123456', age: 24, bio: 'אוהב ספורט וטכנולוגיה', interests: ['ספורט', 'טכנולוגיה', 'מוזיקה'], profilePic: 'https://randomuser.me/api/portraits/men/1.jpg' },
  { username: 'noa_levi', email: 'noa@gmail.com', password: '123456', age: 22, bio: 'צלמת חובבת וגולשת', interests: ['צילום', 'גלישה', 'אמנות'], profilePic: 'https://randomuser.me/api/portraits/women/2.jpg' },
  { username: 'yossi_mizrahi', email: 'yossi@gmail.com', password: '123456', age: 27, bio: 'מפתח תוכנה ביום גיימר בלילה', interests: ['גיימינג', 'תכנות', 'קולנוע'], profilePic: 'https://randomuser.me/api/portraits/men/3.jpg' },
  { username: 'maya_shapiro', email: 'maya@gmail.com', password: '123456', age: 21, bio: 'סטודנטית לעיצוב גרפי', interests: ['עיצוב', 'אמנות', 'אופנה'], profilePic: 'https://randomuser.me/api/portraits/women/4.jpg' },
  { username: 'ron_bar', email: 'ron@gmail.com', password: '123456', age: 25, bio: 'טיולים ואוכל זה החיים', interests: ['טיולים', 'אוכל', 'ספורט'], profilePic: 'https://randomuser.me/api/portraits/men/5.jpg' },
  { username: 'shira_katz', email: 'shira@gmail.com', password: '123456', age: 23, bio: 'מוזיקאית ומורה לגיטרה', interests: ['מוזיקה', 'גיטרה', 'שירה'], profilePic: 'https://randomuser.me/api/portraits/women/6.jpg' },
  { username: 'amit_peretz', email: 'amit@gmail.com', password: '123456', age: 26, bio: 'יזם סטארטאפ, קפה שחור בלבד', interests: ['יזמות', 'טכנולוגיה', 'קפה'], profilePic: 'https://randomuser.me/api/portraits/men/7.jpg' },
  { username: 'tal_friedman', email: 'tal@gmail.com', password: '123456', age: 20, bio: 'חובב כדורסל ופיצה', interests: ['כדורסל', 'אוכל', 'ספורט'], profilePic: 'https://randomuser.me/api/portraits/men/8.jpg' },
  { username: 'dana_green', email: 'dana@gmail.com', password: '123456', age: 28, bio: 'רצה מרתונים ואוכלת בריא', interests: ['ריצה', 'בריאות', 'טבע'], profilePic: 'https://randomuser.me/api/portraits/women/9.jpg' },
  { username: 'omer_wolf', email: 'omer@gmail.com', password: '123456', age: 22, bio: 'DJ בסופ"ש מתכנת בשבוע', interests: ['מוזיקה', 'תכנות', 'גיימינג'], profilePic: 'https://randomuser.me/api/portraits/men/10.jpg' },
  { username: 'liav_cohen', email: 'liav@gmail.com', password: '123456', age: 23, bio: 'שחקן כדורגל וחובב קולנוע', interests: ['כדורגל', 'קולנוע', 'ספורט'], profilePic: 'https://randomuser.me/api/portraits/men/11.jpg' },
  { username: 'hila_gold', email: 'hila@gmail.com', password: '123456', age: 25, bio: 'בלוגרית אוכל ומטיילת', interests: ['אוכל', 'טיולים', 'צילום'], profilePic: 'https://randomuser.me/api/portraits/women/12.jpg' },
  { username: 'noam_ben', email: 'noam@gmail.com', password: '123456', age: 29, bio: 'מהנדס ואוהב הרים', interests: ['הרים', 'טיולים', 'טכנולוגיה'], profilePic: 'https://randomuser.me/api/portraits/men/13.jpg' },
  { username: 'tali_sharon', email: 'tali@gmail.com', password: '123456', age: 21, bio: 'רקדנית ואוהבת חיות', interests: ['ריקוד', 'חיות', 'מוזיקה'], profilePic: 'https://randomuser.me/api/portraits/women/14.jpg' },
  { username: 'guy_israeli', email: 'guy@gmail.com', password: '123456', age: 26, bio: 'גיימר מקצועי ואוהב פיצה', interests: ['גיימינג', 'אוכל', 'טכנולוגיה'], profilePic: 'https://randomuser.me/api/portraits/men/15.jpg' },
  { username: 'michal_stern', email: 'michal@gmail.com', password: '123456', age: 24, bio: 'יוגה בבוקר קוד בערב', interests: ['יוגה', 'בריאות', 'תכנות'], profilePic: 'https://randomuser.me/api/portraits/women/16.jpg' },
  { username: 'eran_levy', email: 'eran@gmail.com', password: '123456', age: 27, bio: 'מוזיקאי ומפיק מוזיקה', interests: ['מוזיקה', 'הפקה', 'גיטרה'], profilePic: 'https://randomuser.me/api/portraits/men/17.jpg' },
  { username: 'chen_avraham', email: 'chen@gmail.com', password: '123456', age: 22, bio: 'צייר ומעצב', interests: ['ציור', 'עיצוב', 'אמנות'], profilePic: 'https://randomuser.me/api/portraits/women/18.jpg' },
  { username: 'bar_cohen', email: 'bar@gmail.com', password: '123456', age: 20, bio: 'סטודנט למדעי המחשב', interests: ['תכנות', 'מתמטיקה', 'גיימינג'], profilePic: 'https://randomuser.me/api/portraits/men/19.jpg' },
  { username: 'shay_miller', email: 'shay@gmail.com', password: '123456', age: 28, bio: 'שף אמateur ורץ', interests: ['בישול', 'ריצה', 'אוכל'], profilePic: 'https://randomuser.me/api/portraits/men/20.jpg' },
];

const videoPosts = [
  { content: 'גלישה מטורפת היום בים! 🏄', mediaUrl: 'https://www.pexels.com/download/video/8494850/', mediaType: 'video', tags: ['גלישה', 'ים', 'ספורט'] },
  { content: 'טיול מדהים בהרים 🏔️', mediaUrl: 'https://www.pexels.com/download/video/9113185/', mediaType: 'video', tags: ['טיול', 'טבע', 'הרים'] },
  { content: 'ג\'אם מוזיקלי עם החברים 🎸', mediaUrl: 'https://www.pexels.com/download/video/8513565/', mediaType: 'video', tags: ['מוזיקה', 'גיטרה'] },
  { content: 'אימון כושר הבוקר 💪', mediaUrl: 'https://www.pexels.com/download/video/35585700/', mediaType: 'video', tags: ['ספורט', 'כושר'] },
  { content: 'בישול ארוחת ערב מיוחדת 🍳', mediaUrl: 'https://www.pexels.com/download/video/6840121/', mediaType: 'video', tags: ['בישול', 'אוכל'] },
  { content: 'ריצה של 10 קמ הבוקר 🏃', mediaUrl: 'https://www.pexels.com/download/video/5929364/', mediaType: 'video', tags: ['ריצה', 'ספורט'] },
];
const imagePosts = [
  { content: 'יום נהדר בחוף הים! ☀️', mediaUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600', mediaType: 'image', tags: ['חופשה', 'ים'] },
  { content: 'סיימתי את הפרויקט הגדול! 🎉', mediaUrl: '', mediaType: 'none', tags: ['תכנות', 'הישג'] },
  { content: 'הצילום הכי טוב שעשיתי השנה 📸', mediaUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600', mediaType: 'image', tags: ['צילום', 'טבע'] },
  { content: 'מי רוצה לצאת לריצה מחר? 🏃', mediaUrl: '', mediaType: 'none', tags: ['ספורט', 'ריצה'] },
  { content: 'הכינותי פסטה הכי טעימה 🍝', mediaUrl: 'https://images.unsplash.com/photo-1551183053-bf91798d454e?w=600', mediaType: 'image', tags: ['אוכל', 'בישול'] },
  { content: 'קונצרט מדהים הלילה! 🎸', mediaUrl: '', mediaType: 'none', tags: ['מוזיקה', 'בידור'] },
  { content: 'נוף מהטיול בצפון 🌄', mediaUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600', mediaType: 'image', tags: ['טיול', 'טבע'] },
  { content: 'קפה בוקר + קוד = יום מושלם ☕', mediaUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600', mediaType: 'image', tags: ['קפה', 'תכנות'] },
  { content: 'משחק כדורסל היום, ניצחנו! 🏀', mediaUrl: '', mediaType: 'none', tags: ['ספורט', 'כדורסל'] },
  { content: 'שקיעה מדהימה מהחלון 🌅', mediaUrl: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=600', mediaType: 'image', tags: ['טבע', 'שקיעה'] },
  { content: 'מי אוהב סושי? 🍣', mediaUrl: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=600', mediaType: 'image', tags: ['אוכל', 'סושי'] },
  { content: 'ספר חדש התחלתי היום 📚', mediaUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600', mediaType: 'image', tags: ['קריאה', 'ספרים'] },
];

const groups = [
  { name: 'מפתחי Web ישראל', description: 'קבוצה למפתחי אינטרנט ישראלים', isPrivate: false, interests: ['תכנות', 'Web', 'טכנולוגיה'] },
  { name: 'חובבי ספורט TLV', description: 'לכל מי שאוהב לזוז ולהזיע', isPrivate: false, interests: ['ספורט', 'ריצה', 'כדורסל'] },
  { name: 'צלמים מקצועיים 📸', description: 'קבוצה פרטית לצלמים רציניים', isPrivate: true, interests: ['צילום', 'אמנות'] },
];

const messageTexts = [
  'היי! מה שלומך?',
  'נתראה מחר?',
  'ראית את הפוסט האחרון שלי?',
  'בוא נצא לקפה השבוע',
  'איזה כיף שנוסיף אחד את השני!',
  'שלח לי את הקובץ בבקשה',
  'מה המצב? 😄',
  'נהנית מהטיול?',
  'מתי אנחנו נפגשים?',
  'ראית את המשחק אתמול?',
];

async function seed() {
  try {
    await mongoose.connect('mongodb://localhost:27017/social_network');
    console.log('✅ Connected to MongoDB');

    await User.deleteMany({});
    await Post.deleteMany({});
    await Group.deleteMany({});
    await Message.deleteMany({});
    console.log('🗑️  Cleared old data');

    const createdUsers = [];
    for (const userData of usersData) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
    }
    console.log(`👥 Created ${createdUsers.length} users with profile pictures`);

    for (let i = 0; i < createdUsers.length; i++) {
      const user = createdUsers[i];
      for (let j = 1; j <= 6; j++) {
        const friendIndex = (i + j) % createdUsers.length;
        const friend = createdUsers[friendIndex];
        if (!user.friends.includes(friend._id)) {
          user.friends.push(friend._id);
        }
        if (!friend.friends.includes(user._id)) {
          friend.friends.push(user._id);
        }
      }
    }

    for (const user of createdUsers) {
      await user.save();
    }
    console.log('🤝 Connected friends (6+ each)');

    const allPosts = [...imagePosts, ...videoPosts];
    for (let i = 0; i < allPosts.length; i++) {
      const author = createdUsers[i % createdUsers.length];
      const post = new Post({ ...allPosts[i], author: author._id });

      const likersCount = Math.floor(Math.random() * 8);
      for (let j = 0; j < likersCount; j++) {
        const liker = createdUsers[Math.floor(Math.random() * createdUsers.length)];
        if (!post.likes.includes(liker._id)) {
          post.likes.push(liker._id);
        }
      }

      const commentTexts = ['נראה מדהים!', 'וואו 😍', 'כיף!', 'אני רוצה להיות שם!', 'מטורף! 🔥'];
      const commentsCount = Math.floor(Math.random() * 3);
      for (let k = 0; k < commentsCount; k++) {
        const commenter = createdUsers[Math.floor(Math.random() * createdUsers.length)];
        post.comments.push({
          author: commenter._id,
          content: commentTexts[Math.floor(Math.random() * commentTexts.length)]
        });
      }

      await post.save();
    }
    console.log(`📝 Created ${allPosts.length} posts (images + videos)`);

    for (let i = 0; i < groups.length; i++) {
      const admin = createdUsers[i];
      const group = new Group({
        ...groups[i],
        admin: admin._id,
        members: [
          admin._id,
          createdUsers[(i + 1) % createdUsers.length]._id,
          createdUsers[(i + 2) % createdUsers.length]._id,
          createdUsers[(i + 3) % createdUsers.length]._id,
        ]
      });
      await group.save();
    }
    console.log(`🏘️  Created ${groups.length} groups`);

    for (let i = 0; i < 30; i++) {
      const sender = createdUsers[i % createdUsers.length];
      const receiver = createdUsers[(i + 1) % createdUsers.length];
      const message = new Message({
        sender: sender._id,
        receiver: receiver._id,
        content: messageTexts[i % messageTexts.length],
        isRead: Math.random() > 0.5
      });
      await message.save();
    }
    console.log('💬 Created 30 messages');

    console.log('');
    console.log('✅ Seed completed! Login with any user:');
    console.log('   username: david_cohen | password: 123456');
    console.log('   username: noa_levi    | password: 123456');
    console.log('   username: shay_miller | password: 123456');

    process.exit(0);

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();