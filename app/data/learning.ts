export interface QuizQuestion { question: string; answers: string[]; correct: number; explanation: string; reference: string }
export interface BibleQuiz { id: string; title: string; description: string; difficulty: string; questions: QuizQuestion[] }
export interface PlanDay { id: string; title: string; description: string; bookId: string; book: string; chapter: number; passage: string }
export interface StudyPlan { id: string; title: string; description: string; theme: string; days: PlanDay[] }

export const bibleQuizzes: BibleQuiz[] = [
  { id: 'stories-faith', title: 'Stories of faith', description: 'People who trusted God one step at a time.', difficulty: 'Easy', questions: [
    { question: 'Who trusted God and faced the giant Goliath?', answers: ['David', 'Jonah', 'Gideon', 'Solomon'], correct: 0, explanation: 'David trusted that the LORD, who had delivered him before, would deliver him from Goliath.', reference: '1 Samuel 17' },
    { question: 'Who was instructed to build an ark?', answers: ['Moses', 'Noah', 'Abraham', 'Elijah'], correct: 1, explanation: 'God instructed Noah to build an ark before the flood.', reference: 'Genesis 6–8' },
    { question: 'Who continued praying after a royal decree forbade it?', answers: ['Daniel', 'Joshua', 'Paul', 'Job'], correct: 0, explanation: 'Daniel continued praying three times a day and was thrown into the lions’ den.', reference: 'Daniel 6' },
    { question: 'Who left his homeland in response to God’s call?', answers: ['Samuel', 'Abram', 'Isaiah', 'Peter'], correct: 1, explanation: 'Abram went as the LORD had told him, beginning the family journey told in Genesis.', reference: 'Genesis 12:1–4' },
    { question: 'Which woman approached King Ahasuerus to help save her people?', answers: ['Ruth', 'Deborah', 'Esther', 'Miriam'], correct: 2, explanation: 'Esther risked approaching the king and asked him to protect her people.', reference: 'Esther 4–7' },
  ]},
  { id: 'jesus-parables', title: 'Parables of Jesus', description: 'Remember the stories Jesus used to teach.', difficulty: 'Medium', questions: [
    { question: 'Who helped the injured traveler in Jesus’ parable?', answers: ['A priest', 'A Levite', 'A Samaritan', 'A soldier'], correct: 2, explanation: 'The Samaritan acted with compassion and became the example of loving one’s neighbor.', reference: 'Luke 10:25–37' },
    { question: 'What did the shepherd do when one sheep was lost?', answers: ['Waited for it', 'Searched for it', 'Bought another', 'Closed the gate'], correct: 1, explanation: 'The shepherd left the ninety-nine and searched until he found the lost sheep.', reference: 'Luke 15:3–7' },
    { question: 'On what kind of ground did seed produce a crop?', answers: ['The path', 'Rocky ground', 'Among thorns', 'Good ground'], correct: 3, explanation: 'The seed on good ground produced fruit in different amounts.', reference: 'Mark 4:1–20' },
    { question: 'What did the younger son do when he returned home?', answers: ['Demanded more', 'Confessed his wrong', 'Hid from his father', 'Brought a gift'], correct: 1, explanation: 'He acknowledged that he had sinned, and his father welcomed him with compassion.', reference: 'Luke 15:11–32' },
    { question: 'What distinguished the wise builder?', answers: ['A larger house', 'A rock foundation', 'More workers', 'A city location'], correct: 1, explanation: 'Jesus compared those who hear and do his words to a person building on rock.', reference: 'Matthew 7:24–27' },
  ]},
  { id: 'bible-journey', title: 'The Bible journey', description: 'Connect major moments from Genesis to Acts.', difficulty: 'Medium', questions: [
    { question: 'Which book begins with creation?', answers: ['Exodus', 'Genesis', 'Psalms', 'Matthew'], correct: 1, explanation: 'Genesis opens the Bible with the creation accounts.', reference: 'Genesis 1–2' },
    { question: 'Who led Israel out of Egypt?', answers: ['Moses', 'David', 'Joshua', 'Samuel'], correct: 0, explanation: 'God called Moses to confront Pharaoh and lead the Israelites out.', reference: 'Exodus 3–14' },
    { question: 'Which city became David’s capital?', answers: ['Bethlehem', 'Jericho', 'Jerusalem', 'Samaria'], correct: 2, explanation: 'David captured Jerusalem and established it as his capital.', reference: '2 Samuel 5' },
    { question: 'Where was Jesus born?', answers: ['Nazareth', 'Jerusalem', 'Bethlehem', 'Capernaum'], correct: 2, explanation: 'Matthew and Luke place Jesus’ birth in Bethlehem.', reference: 'Matthew 2; Luke 2' },
    { question: 'Which book describes Pentecost and the early church?', answers: ['Romans', 'Acts', 'Hebrews', 'Revelation'], correct: 1, explanation: 'Acts describes Pentecost and the message spreading beyond Jerusalem.', reference: 'Acts 2' },
  ]},
  { id: 'torah', title: 'The Torah', description: 'Creation, covenant, Exodus, and Israel’s foundational books.', difficulty: 'Medium', questions: [
    { question: 'What sign did God give after the flood?', answers: ['A star', 'A rainbow', 'A pillar of fire', 'A stone altar'], correct: 1, explanation: 'The rainbow is presented as the sign of God’s covenant with Noah and every living creature.', reference: 'Genesis 9:8–17' },
    { question: 'What new name was given to Jacob?', answers: ['Judah', 'Ephraim', 'Israel', 'Benjamin'], correct: 2, explanation: 'After wrestling through the night, Jacob received the name Israel.', reference: 'Genesis 32:22–32' },
    { question: 'What food appeared on the ground for Israel in the wilderness?', answers: ['Manna', 'Figs', 'Barley', 'Grapes'], correct: 0, explanation: 'The people called the bread-like provision manna.', reference: 'Exodus 16' },
    { question: 'At which mountain did Israel enter a covenant and receive the commandments?', answers: ['Carmel', 'Zion', 'Sinai', 'Tabor'], correct: 2, explanation: 'Exodus describes Israel camping at Mount Sinai, where the covenant words were given.', reference: 'Exodus 19–24' },
    { question: 'Who was chosen to succeed Moses?', answers: ['Aaron', 'Caleb', 'Joshua', 'Eleazar'], correct: 2, explanation: 'Moses commissioned Joshua to lead the people after him.', reference: 'Numbers 27:18–23; Deuteronomy 31' },
  ]},
  { id: 'israel-history', title: 'Israel’s history', description: 'Judges, kings, divided kingdoms, exile, and return.', difficulty: 'Medium', questions: [
    { question: 'Which judge led Israel alongside Barak?', answers: ['Naomi', 'Deborah', 'Hannah', 'Abigail'], correct: 1, explanation: 'Deborah was a prophet and judge who summoned Barak.', reference: 'Judges 4–5' },
    { question: 'Who was Israel’s first king?', answers: ['David', 'Saul', 'Solomon', 'Samuel'], correct: 1, explanation: 'Samuel anointed Saul, from the tribe of Benjamin, as Israel’s first king.', reference: '1 Samuel 9–10' },
    { question: 'Who built the first temple in Jerusalem?', answers: ['David', 'Hezekiah', 'Solomon', 'Josiah'], correct: 2, explanation: 'Solomon built and dedicated the temple described in 1 Kings.', reference: '1 Kings 6–8' },
    { question: 'Which empire conquered Jerusalem and destroyed the temple?', answers: ['Persia', 'Babylon', 'Greece', 'Egypt'], correct: 1, explanation: 'Babylon captured Jerusalem and burned the temple in the sixth century BCE.', reference: '2 Kings 24–25' },
    { question: 'Who led a rebuilding of Jerusalem’s walls?', answers: ['Ezra', 'Nehemiah', 'Zerubbabel', 'Mordecai'], correct: 1, explanation: 'Nehemiah organized the rebuilding of Jerusalem’s walls despite opposition.', reference: 'Nehemiah 2–6' },
  ]},
  { id: 'wisdom-poetry', title: 'Wisdom and poetry', description: 'Psalms, Proverbs, Job, and reflections on faithful living.', difficulty: 'Medium', questions: [
    { question: 'Which book opens with “The LORD is my shepherd”?', answers: ['Job', 'Psalms', 'Proverbs', 'Ecclesiastes'], correct: 1, explanation: 'These words begin Psalm 23.', reference: 'Psalm 23:1' },
    { question: 'According to Proverbs, what is the beginning of knowledge?', answers: ['Great wealth', 'The fear of the LORD', 'Long life', 'Public honor'], correct: 1, explanation: 'Proverbs begins by describing the fear of the LORD as the beginning of knowledge.', reference: 'Proverbs 1:7' },
    { question: 'Who remained at the center of the long debate about suffering?', answers: ['Job', 'Asaph', 'Solomon', 'Agur'], correct: 0, explanation: 'The book of Job explores suffering through Job’s losses, conversations, and encounter with God.', reference: 'Job 1–42' },
    { question: 'Which book repeatedly says that there is a time for different activities?', answers: ['Song of Songs', 'Ecclesiastes', 'Psalms', 'Proverbs'], correct: 1, explanation: 'Ecclesiastes 3 contains the poem about a time for every purpose.', reference: 'Ecclesiastes 3:1–8' },
    { question: 'Which book celebrates love through a collection of poems?', answers: ['Ruth', 'Song of Songs', 'Lamentations', 'Esther'], correct: 1, explanation: 'Song of Songs is a collection of poetic speeches celebrating love and longing.', reference: 'Song of Songs' },
  ]},
  { id: 'prophets', title: 'Voices of the prophets', description: 'Calls to justice, faithfulness, repentance, and hope.', difficulty: 'Hard', questions: [
    { question: 'Which prophet confronted the prophets of Baal on Mount Carmel?', answers: ['Elijah', 'Isaiah', 'Jeremiah', 'Amos'], correct: 0, explanation: 'Elijah called Israel to choose whom they would serve at Mount Carmel.', reference: '1 Kings 18' },
    { question: 'Which prophet saw a valley of dry bones?', answers: ['Daniel', 'Ezekiel', 'Hosea', 'Micah'], correct: 1, explanation: 'Ezekiel’s vision used dry bones as an image of restoration for Israel.', reference: 'Ezekiel 37' },
    { question: 'Who was sent to preach to Nineveh?', answers: ['Nahum', 'Jonah', 'Joel', 'Obadiah'], correct: 1, explanation: 'Jonah was sent to Nineveh and initially fled in the opposite direction.', reference: 'Jonah 1–4' },
    { question: 'Which prophet described a suffering servant in chapter 53?', answers: ['Isaiah', 'Jeremiah', 'Zechariah', 'Malachi'], correct: 0, explanation: 'Isaiah 53 describes the suffering and vindication of the servant.', reference: 'Isaiah 52:13–53:12' },
    { question: 'Which prophet called for justice to roll down like waters?', answers: ['Amos', 'Haggai', 'Habakkuk', 'Zephaniah'], correct: 0, explanation: 'Amos challenged worship separated from justice and righteousness.', reference: 'Amos 5:21–24' },
  ]},
  { id: 'acts-church', title: 'Acts and the early church', description: 'Pentecost, mission, community, and the journeys of Paul.', difficulty: 'Medium', questions: [
    { question: 'Who spoke to the crowd at Pentecost?', answers: ['Peter', 'Thomas', 'Stephen', 'Barnabas'], correct: 0, explanation: 'Peter addressed the crowd and connected the event with Jesus and the prophets.', reference: 'Acts 2' },
    { question: 'Who met an Ethiopian official on the road from Jerusalem to Gaza?', answers: ['Philip', 'Paul', 'Silas', 'James'], correct: 0, explanation: 'Philip explained Isaiah to the official, who then asked to be baptized.', reference: 'Acts 8:26–40' },
    { question: 'On the road to which city did Saul encounter Jesus?', answers: ['Antioch', 'Damascus', 'Rome', 'Ephesus'], correct: 1, explanation: 'Saul’s encounter occurred while he was traveling to Damascus.', reference: 'Acts 9' },
    { question: 'Who welcomed Peter after receiving a vision in Caesarea?', answers: ['Cornelius', 'Lydia', 'Aquila', 'Felix'], correct: 0, explanation: 'Cornelius gathered his household to hear Peter, marking an important expansion of the mission.', reference: 'Acts 10' },
    { question: 'Which couple worked with Paul as tentmakers?', answers: ['Ananias and Sapphira', 'Aquila and Priscilla', 'Felix and Drusilla', 'Herod and Bernice'], correct: 1, explanation: 'Paul stayed and worked with Aquila and Priscilla in Corinth.', reference: 'Acts 18:1–3' },
  ]},
  { id: 'letters', title: 'New Testament letters', description: 'Grace, community, spiritual growth, and faithful endurance.', difficulty: 'Hard', questions: [
    { question: 'Which letter contains the description of the “fruit of the Spirit”?', answers: ['Romans', 'Galatians', 'Ephesians', 'Hebrews'], correct: 1, explanation: 'Galatians contrasts works of the flesh with the fruit of the Spirit.', reference: 'Galatians 5:22–23' },
    { question: 'Which chapter is widely known for its teaching about love?', answers: ['Romans 8', '1 Corinthians 13', 'Ephesians 6', 'Hebrews 11'], correct: 1, explanation: 'First Corinthians 13 describes the character and endurance of love.', reference: '1 Corinthians 13' },
    { question: 'Which letter describes the armor of God?', answers: ['Ephesians', 'Philippians', 'Colossians', '1 Thessalonians'], correct: 0, explanation: 'Ephesians uses armor as an image for standing firm in faith.', reference: 'Ephesians 6:10–18' },
    { question: 'Which letter says faith without works is dead?', answers: ['James', 'Titus', 'Philemon', '2 Peter'], correct: 0, explanation: 'James argues that genuine faith is demonstrated through action.', reference: 'James 2:14–26' },
    { question: 'Which letter develops a long list of people who lived by faith?', answers: ['Romans', 'Hebrews', '1 John', 'Jude'], correct: 1, explanation: 'Hebrews 11 recalls many biblical figures as examples of faith.', reference: 'Hebrews 11' },
  ]},
  { id: 'revelation-hope', title: 'Revelation and hope', description: 'Images, churches, worship, perseverance, and new creation.', difficulty: 'Hard', questions: [
    { question: 'To how many churches are messages addressed near the beginning of Revelation?', answers: ['Three', 'Seven', 'Twelve', 'Forty'], correct: 1, explanation: 'Revelation addresses seven churches in the Roman province of Asia.', reference: 'Revelation 1–3' },
    { question: 'Who is described as worthy to open the scroll?', answers: ['The lion and the Lamb', 'An elder', 'Michael', 'John'], correct: 0, explanation: 'The vision identifies the conquering Lion with the slain Lamb, who takes the scroll.', reference: 'Revelation 5' },
    { question: 'What number is associated with the beast?', answers: ['144', '490', '666', '1,000'], correct: 2, explanation: 'Revelation names 666 as the number of the beast.', reference: 'Revelation 13:18' },
    { question: 'What city descends from heaven in the final vision?', answers: ['Rome', 'Babylon', 'New Jerusalem', 'Bethlehem'], correct: 2, explanation: 'John sees the holy city, New Jerusalem, coming down from God.', reference: 'Revelation 21' },
    { question: 'What is absent from the new creation described in Revelation 21?', answers: ['A river', 'Trees', 'Death', 'Nations'], correct: 2, explanation: 'The vision promises that death, mourning, crying, and pain will be no more.', reference: 'Revelation 21:1–4' },
  ]},
]

export const studyPlans: StudyPlan[] = [
  { id: 'quiet-psalms', title: 'Five quiet mornings', description: 'Begin five days with prayer, trust, and praise in the Psalms.', theme: 'PEACE & PRAYER', days: [
    { id: 'day-1', title: 'The Shepherd', description: 'Rest in God’s guidance and care.', bookId: 'PSA', book: 'Psalms', chapter: 23, passage: 'Psalm 23' },
    { id: 'day-2', title: 'A safe place', description: 'Bring fear into the presence of God.', bookId: 'PSA', book: 'Psalms', chapter: 46, passage: 'Psalm 46' },
    { id: 'day-3', title: 'Known completely', description: 'Reflect on being fully known.', bookId: 'PSA', book: 'Psalms', chapter: 139, passage: 'Psalm 139' },
    { id: 'day-4', title: 'Lift your eyes', description: 'Remember where help comes from.', bookId: 'PSA', book: 'Psalms', chapter: 121, passage: 'Psalm 121' },
    { id: 'day-5', title: 'Let everything praise', description: 'End the plan with praise.', bookId: 'PSA', book: 'Psalms', chapter: 150, passage: 'Psalm 150' },
  ]},
  { id: 'meet-jesus', title: 'Meet Jesus in John', description: 'Follow five encounters that reveal Jesus’ identity and compassion.', theme: 'LIFE OF JESUS', days: [
    { id: 'day-1', title: 'The Word becomes flesh', description: 'Begin with John’s opening portrait.', bookId: 'JHN', book: 'John', chapter: 1, passage: 'John 1' },
    { id: 'day-2', title: 'A conversation at night', description: 'Listen to Jesus and Nicodemus.', bookId: 'JHN', book: 'John', chapter: 3, passage: 'John 3' },
    { id: 'day-3', title: 'Living water', description: 'Meet the Samaritan woman at the well.', bookId: 'JHN', book: 'John', chapter: 4, passage: 'John 4' },
    { id: 'day-4', title: 'Bread of life', description: 'Consider what truly sustains life.', bookId: 'JHN', book: 'John', chapter: 6, passage: 'John 6' },
    { id: 'day-5', title: 'Resurrection and life', description: 'Walk with Jesus to Lazarus’ tomb.', bookId: 'JHN', book: 'John', chapter: 11, passage: 'John 11' },
  ]},
  { id: 'courage', title: 'Courage for the next step', description: 'Five passages for seasons that require trust and perseverance.', theme: 'COURAGE & TRUST', days: [
    { id: 'day-1', title: 'Be strong and courageous', description: 'Receive Joshua’s commission.', bookId: 'JOS', book: 'Joshua', chapter: 1, passage: 'Joshua 1' },
    { id: 'day-2', title: 'Trust with all your heart', description: 'Release the need to understand everything.', bookId: 'PRO', book: 'Proverbs', chapter: 3, passage: 'Proverbs 3' },
    { id: 'day-3', title: 'Do not fear', description: 'Hear God’s promise through Isaiah.', bookId: 'ISA', book: 'Isaiah', chapter: 41, passage: 'Isaiah 41' },
    { id: 'day-4', title: 'Peace in anxiety', description: 'Practice prayer with thanksgiving.', bookId: 'PHP', book: 'Philippians', chapter: 4, passage: 'Philippians 4' },
    { id: 'day-5', title: 'Run with endurance', description: 'Keep looking to Jesus.', bookId: 'HEB', book: 'Hebrews', chapter: 12, passage: 'Hebrews 12' },
  ]},
]
