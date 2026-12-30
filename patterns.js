'use strict';
/* Topics that the real papers ask again and again. Tested by test_app.mjs.
   [name, words to look for, short forms to look for in capitals]. 
   shortcut: topics are found by words, so a few questions land in a wrong topic; tighten the words when you see one. */
const STATE_PATTERNS = [
  ["Kerala reformers", /\b(?:narayana guru|chattampi|ayyankali|vagbhat|poykayil|pandit karuppan|vaikunda|sahodaran ayyappan|bhattathirip|mannath|sadhu ?jana|atmavidya|yogakshema|prathyaksha|thycaud|sivayogi|vakkom|makthi|kuriakose|chavara|palpu|samathwa)/i, /\b(?:SNDP\b)/],
  ["Kerala struggles", /\b(?:vaikom satyagraha|guruvayur satyagraha|payyannur|malabar rebellion|moplah|mappila (revolt|rebellion)|kayyur|punnapra|temple entry|paliyam|channar|(malayali|ezhava) memorial|nivarthana|abstention|kallumala|kuttamkulam|karivellur|electricity agitation|savarna jatha|tali (temple|satyagraha|samaram))/i],
  ["Kings and early revolts of Kerala", /\b(?:marthanda varma|pazhassi|velu ?thampi|kundara|kurichya|attingal revolt|swathi thirunal|colachel|dharma ?raja|zamorin|kunjali|sakthan|paliath|srirangapat|de lannoy|sree chithira|sethu lakshmi)/i],
  ["Kerala rivers, lakes and dams", /\b(?:periyar|bharathappuzha|pamba|chaliyar|kabani|bhavani|vembanad|ashtamudi|sasthamkotta|kayal|backwater|west.flowing|east.flowing|idukki dam|pallivasal|mullaperiyar|river.*kerala|kerala.*river)/i],
  ["Kerala forests and wildlife parks", /\b(?:eravikulam|silent valley|thattek|wayanad (wildlife|sanct)|periyar (tiger|wildlife)|chinnar|mathikettan|neyyar|peppara|anamudi|pampadum|shola|parambikulam|aralam|choolannur|neelakurinji)/i],
  ["Malayalam writers and books", /\b(?:novels?\b|poet|poem|ezhuthachan|jnanpith|vayalar|kumaran asan|vallathol|ulloor|basheer|thakazhi|m\.? ?t\.? vasudevan|autobiograph|kerala sahitya|sahitya akademi)/i],
  ["Kerala arts and cinema", /\b(?:kathakali|koodiyattam|mohiniyattam|theyyam|thullal|padayani|kalamandalam|art form|malayalam (film|cinema|movie)|state film|folk)/i],
  ["Kerala government schemes", /\b(?:kudumbashree|life mission|aardram|haritha|ente (keralam|koodu|maram|jilla)|snehapoorvam|vayomithram|kerala government|kerala state|social security mission|government of kerala)/i],
  ["Gandhi and the freedom movement", /\b(?:gandhi(?! canal|nagar)|non.cooperation|quit india|salt (march|satyagraha)|dandi|civil disobedience|champaran|chauri|jallianwala|rowlatt|khilafat|simon commission|round table|indian national congress|swadeshi|bose|bhagat singh)/i, /\b(?:INA\b)/],
  ["1857 revolt and early risings", /\b(?:1857|santhal|sepoy|rani lakshmi|kunwar singh|nana sahib|tantia|mangal pandey|begum hazrat|sannyasi)/i],
  ["Social reformers of India", /\b(?:raja ?ram ?mohan|brahmo|arya samaj|dayananda|vivekananda|ramakrishna mission|jyotir?ao|phule|pandita ramabai|vidyasagar|satyashodhak|prarthana|aligarh movement|theosoph)/i],
  ["Fundamental rights and duties", /\b(?:fundamental (right|dut)|article (1[2-9]|2\d|3[0-5])\b|51A|writs?\b|habeas|directive principle|article (3[6-9]|4\d|50|51)\b)/i],
  ["Constitution: making, parts and amendments", /\b(?:constituent assembly|preamble|amendment|schedule|drafting committee|constitution day|ambedkar)/i],
  ["Parliament, President and Governor", /\b(?:parliament|lok sabha|rajya sabha|president of india|vice.president|governor|speaker|impeach|money bill|prime minister|legislative assembly|niyamasabha)/i],
  ["Commissions and rights laws", /\b(?:human rights commission|right to information|election commission|women.s commission|commission for women|finance commission|lokpal|lokayukta|consumer (protection|court|dispute|commission|right)|public service commission|domestic violence|comptroller)/i, /\b(?:NHRC\b|RTI\b|POCSO\b)/],
  ["Local government", /\b(?:panchayat|73rd|74th|municipal|gram sabha|local (self|government)|grama)/i],
  ["Rivers of India", /\b(?:ganga|brahmaputra|indus|godavari|krishna river|kaveri|cauvery|narmada|tapi|yamuna|mahanadi|jhelum|sutlej|tributar|damodar|kosi)/i],
  ["Mountains, plateaus and passes", /\b(?:himalaya|himadri|siwalik|shivalik|karakoram|plateau|western ghats|eastern ghats|aravalli|vindhya| pass\b|palakkad gap|peaks?\b)/i],
  ["Climate, winds and atmosphere", /\b(?:monsoon|rainfall|cyclone|troposphere|stratosphere|ionosphere|atmosphere|ozone|local wind|loo\b|greenhouse|trade winds|isobar|humidity)/i],
  ["Soils, crops and minerals", /\b(?:soils?\b|kharif|rabi|crops?\b|rubber|coffee|jute|coal|iron ore|bauxite|mineral|mica|petroleum)/i],
  ["Ports, waterways, railways and roads", /\b(?:port\b|waterway|railway|national highway|metro\b|airport|vande bharat|shipyard)/i],
  ["Five-Year Plans and economy", /\b(?:five.year plan|planning commission|national income|green revolution|mixed economy|per capita|poverty|liberali|globali|economic)/i, /\b(?:NITI\b|GDP\b)/],
  ["RBI, banks and tax", /\b(?:reserve bank|banks?\b(?!.*(river|left|right))|repo|income tax|tax(es|ation)?\b|currency|inflation|budget)/i, /\b(?:RBI\b|GST\b|NABARD\b)/],
  ["Central government schemes", /\b(?:yojana|scheme|abhiyan|mission\b|programme)/i, /\b(?:MGNREG\b)/],
  ["Vitamins and nutrition", /\b(?:vitamin|scurvy|rickets|beriberi|pellagra|anaemia|goitre|deficien|iodine|protein|balanced diet)/i],
  ["Diseases and what causes them", /\b(?:disease|bacteri|virus(es)?\b(?!.*computer)|malaria|dengue|cholera|tubercul|leptospir|vaccin|pathogen|fungus|epidemic|covid|cancers?\b(?<!tropic of cancer)|diabet)/i, /\b(?:AIDS)/],
  ["Human body", /\b(?:blood|heart|kidney|liver|brain|bone|muscle|nerve|hormone|gland|insulin|retina|eyes?\b(?!.*(apple))|lung|skin|enzyme|digest)/i],
  ["Cells, plants and genetics", /\b(?:cell\b(?!.*(fuel|solar|excel|formula|sheet))|cells\b(?!.*(fuel|solar|excel|formula|sheet|numbers))|mitochond|chromosom|gene(s|tics?)?\b|photosynth|xylem|phloem|chloroph|species\b|classification|leaf\b|seeds?\b)/i, /\b(?:DNA\b)/],
  ["Motion, force and energy", /\b(?:force\b|newton|velocity|accelerat|momentum|gravit|friction|energy|joule|pressure\b(?<!blood pressure)|inertia|escape velocity|density\b(?!.*population)|pascal|work done)/i],
  ["Light and sound", /\b(?:light\b|lens|mirror|refract|reflect|rainbow|dispersion|sound|frequency|echo|ultrasonic|laser)/i],
  ["Electricity and heat", /\b(?:electric|current\b|ohm|resist|volt|transformer|magnet|thermomet|temperature\b(?=.*(scale|body|celsius|kelvin|liquid|gas|melt|boil|critical|heat))|heat|boiling|battery)/i],
  ["Elements, metals and ores", /\b(?:elements?\b(?=.*(period|table|metal|atomic|symbol|gas|chemical))|metals?\b|ore\b|alloy|periodic|atomic|electron|isotope|proton|halogen|noble gas|graphite|diamond)/i],
  ["Acids, bases and everyday chemistry", /\b(?:acid|pH\b|alkali|soap|(common|baking|epsom|sodium|calcium) [a-z]*salts?|salts?\b(?=.*(acid|chemical|solution))|compounds?\b(?=.*(carbon|chemical|formula|organic|ionic|sodium|element))|fertili|carbon dioxide|oxid|molecul|catalyst|plastic|polymer)/i],
  ["Space", /\b(?:chandrayaan|aditya|satellite|gaganyaan|astronaut|(outer )?space (station|mission|agency|shuttle|research|centre|center|walk|day)|spacecraft|space tourist|planet|solar system|moon)/i, /\b(?:ISRO\b|PSLV\b|GSLV\b)/],
  ["Sports", /\b(?:olympic|world cup|cricket|football|hockey|tennis|athlet|medal|trophy|asian games|chess|badminton|khel ratna|kabaddi|sports)/i],
  ["Awards and firsts", /\b(?:nobel|bharat ratna|padma|jnanpith|award|prize|first woman|first (indian|malayali|in india|person))/i],
  ["Who holds the post", /\b(?:chairman|chairperson|chief justice|(current|present) (chairman|president|governor|chief|minister)|director general|chief minister|president of|secretary.general|governor of|appointed as)/i],
  ["World history", /\b(?:french revolution|world war|russian revolution|american (revolution|war)|renaissance|napoleon|lenin|hitler|bastille|industrial revolution|chinese revolution|boston|magna carta|treaty)/i],
  ["UN and world bodies", /\b(?:united nations|headquarter|world bank)/i, /\b(?:UN\b|UNESCO\b|WHO(?!M)\b(?= )(?<=(the|by|of) WHO)|SAARC\b|BRICS\b|G20\b|NATO\b|ASEAN\b|IMF\b)/],
  ["Computer basics and memory", /\b(?:memory|input device|output device|hard disk|keyboard|printers?\b|operating system|byte|software|hardware|motherboard)/i, /\b(?:RAM\b|ROM\b|CPU\b)/],
  ["Internet, cyber law and safety", /\b(?:internet|cyber|IT act|information technology act|phishing|hacking|malware|email|e-mail|browser|network\b(?=.*(computer|LAN|device|topolog))|protocol\b(?=.*(internet|network|transfer|computer|mail))|social media)/i, /\b(?:IP (address|v)|HTTP\b)/],
  ["Word, Excel and shortcut keys", /\b(?:excel|ms word|microsoft word|powerpoint|spreadsheet|ctrl|shortcut|libre)/i],
  ["Environment", /\b(?:environment|biodivers|wetland|ramsar|pollut|ecosystem|endangered|red data|biosphere|sustainable|global warming|kyoto|paris agreement|tiger|disaster)/i],
  ["Road safety and vehicles", /\b(?:motor vehicle|driving|licen[cs]e|traffic|overtak|vehicle|brake|engines?\b|clutch|gears?\b)/i],
  ["Fire and first aid", /\b(?:fires?\b(?=.*(extinguish|class|fight|safety|electric|foam|station|burn|oil))|extinguish|first aid|burn|fracture|rescue)/i, /\b(?:CPR\b|LPG\b)/],
  ["Police and criminal law", /\b(?:penal code|CrPC|nyaya sanhita|evidence act|police\b|arrest|offence|punish|warrant)/i, /\b(?:IPC\b|BNS\b|FIR\b)/]
];
// The same topics in Malayalam. No \b here: it does not work with Malayalam letters.
const STATE_MALAYALAM = {
  "Kerala reformers": /നാരായണ ?ഗുരു|ചട്ടമ്പി|അയ്യങ്കാളി|വാഗ്ഭട|പൊയ്കയിൽ|കറുപ്പൻ|വൈകുണ്ഠ|സഹോദരൻ അയ്യപ്പ|ഭട്ടതിരിപ്പാട|മന്നത്ത|സാധുജന|ആത്മവിദ്യ|യോഗക്ഷേമ|തൈക്കാട|ശിവയോഗി|വക്കം|മക്തി|കുര്യാക്കോസ|ചാവറ|സമത്വ ?സമാജ|നവോത്ഥാന/,
  "Kerala struggles": /വൈക്കം|ഗുരുവായൂർ|പയ്യന്നൂർ|മലബാർ (കലാപ|ലഹള)|മാപ്പിള|കയ്യൂർ|പുന്നപ്ര|ക്ഷേത്രപ്രവേശന|പാലിയം|ചാന്നാർ|മെമ്മോറിയൽ|നിവർത്തന|കല്ലുമാല|കുട്ടംകുള|കരിവെള്ളൂർ|വൈദ്യുതി പ്രക്ഷോഭ|ഇലക്ട്രിസിറ്റി ?സമര|സവർണ്ണ? ?ജാഥ|തളി(?!പ|ക)/,
  "Kings and early revolts of Kerala": /മാർത്താണ്ഡ|പഴശ്ശി|വേലുത്തമ്പി|കുണ്ടറ|കുറിച്യ|ആറ്റിങ്ങൽ|സ്വാതി ?തിരുനാൾ|കുളച്ചൽ|ധർമ്മ? ?രാജ|സാമൂതിരി|കുഞ്ഞാലി|ശക്തൻ|ചിത്തിര ?തിരുനാൾ|സേതു ?ലക്ഷ്മി|തിരുവിതാംകൂർ/,
  "Kerala rivers, lakes and dams": /പെരിയാർ|ഭാരതപ്പുഴ|പമ്പ(?!്)|ചാലിയാർ|കബനി|ഭവാനി|വേമ്പനാട|അഷ്ടമുടി|ശാസ്താംകോട്ട|കായൽ|കായലു|ഇടുക്കി (ഡാം|അണക്കെട്ട)|പള്ളിവാസൽ|മുല്ലപ്പെരിയാർ|മൂലമറ്റം|(?<!ആലപ്)പുഴ/,
  "Kerala forests and wildlife parks": /ഇരവികുള|സൈലന്റ് ?വാലി|തട്ടേക്കാട|വന്യജീവി ?സങ്കേത|ദേശീയോദ്യാന|ചിന്നാർ|മതികെട്ടാൻ|നെയ്യാർ|പേപ്പാറ|ആനമുടി|പാമ്പാടും|ചോല|പറമ്പിക്കുള|ആറളം|നീലക്കുറിഞ്ഞി/,
  "Malayalam writers and books": /നോവൽ|നോവലി|കവിത|കവി(?!ഞ്)|കവിയ|എഴുത്തച്ഛൻ|ജ്ഞാനപീഠ|വയലാർ രാമ|കുമാരനാശാൻ|വള്ളത്തോൾ|ഉള്ളൂർ|ബഷീർ|തകഴി|വാസുദേവൻ നായർ|ആത്മകഥ|സാഹിത്യ|(?<!പ്ര)കൃതി|രചയിതാ|രചിച്ച|കഥാപാത്ര|ഗ്രന്ഥ/,
  "Kerala arts and cinema": /കഥകളി|കൂടിയാട്ട|മോഹിനിയാട്ട|തെയ്യ|തുള്ളൽ|പടയണി|കലാമണ്ഡല|കലാരൂപ|സിനിമ|ചലച്ചിത്ര|നാടൻ|നൃത്ത/,
  "Kerala government schemes": /കുടുംബശ്രീ|ലൈഫ് മിഷൻ|ആർദ്രം|ഹരിത ?കേരള|എന്റെ (കേരള|കൂട|മര)|സ്നേഹപൂർവ|വയോമിത്ര|കേരള (സർക്കാർ|ഗവൺമെന്റ|സർക്കാരി)|സാമൂഹ്യ ?സുരക്ഷാ മിഷൻ|കേരള സർക്കാരിന്റെ/,
  "Gandhi and the freedom movement": /ഗാന്ധി(?!നഗർ)|നിസ്സഹകരണ|ക്വിറ്റ് ?ഇന്ത്യ|ഉപ്പ്? ?സത്യാഗ്രഹ|ദണ്ഡി|സിവിൽ നിയമലംഘന|നിയമലംഘന|ചമ്പാരൻ|ചൗരി|ജാലിയൻ|റൗലറ്റ|ഖിലാഫത്ത|സൈമൺ|വട്ടമേശ|നാഷണൽ കോൺഗ്രസ|സ്വദേശി|സുഭാഷ് ?ചന്ദ്ര ?ബോസ|ഭഗത് ?സിംഗ|സ്വാതന്ത്ര്യ ?സമര|ബംഗാൾ വിഭജന|ഐ\. ?എൻ\. ?എ/,
  "1857 revolt and early risings": /1857|സന്താൾ|ശിപായി|റാണി ലക്ഷ്മി|ഝാൻസി|കൺവർ|നാനാ ?സാഹിബ|താന്തിയ|മംഗൾ ?പാണ്ഡ|ബീഗം ഹസ്രത്ത|സന്യാസി കലാപ|സന്യാസി ലഹള/,
  "Social reformers of India": /റാം ?മോഹൻ|ബ്രഹ്മ ?സമാജ|ആര്യ ?സമാജ|ദയാനന്ദ|വിവേകാനന്ദ|രാമകൃഷ്ണ ?മിഷൻ|ഫൂലെ|രമാബായ|വിദ്യാസാഗർ|സത്യശോധക|പ്രാർത്ഥനാ|അലിഗഡ്|തിയോസഫി/,
  "Fundamental rights and duties": /മൗലിക|റിട്ട്|റിട്ടു|ഹേബിയസ|നിർദ്ദേശക ?തത്വ|മാർഗ്ഗ?നിർദ്ദേശ|അനുച്ഛേദം (1[2-9]|2\d|3[0-5])|ആർട്ടിക്കിൾ (1[2-9]|2\d|3[0-5])|അവകാശങ്ങള/,
  "Constitution: making, parts and amendments": /നിർമ്മാണ ?(സഭ|സമിതി)|ആമുഖ|ഭേദഗതി|ലിസ്റ്റ|ഭരണഘടനാ? ദിന|അംബേദ്|ഭരണഘടന/,
  "Parliament, President and Governor": /പാർലമെന്റ|ലോക്? ?സഭ|രാജ്യസഭ|രാഷ്ട്രപതി|ഗവർണ|സ്പീക്കർ|ഇംപീച്ച|മണി ബിൽ|പ്രധാനമന്ത്രി|നിയമസഭ|ഓർഡിനൻസ/,
  "Commissions and rights laws": /മനുഷ്യാവകാശ|വിവരാവകാശ|തെരഞ്ഞെടുപ്പ് ?കമ്മീഷ|തിരഞ്ഞെടുപ്പ് ?കമ്മീഷ|വനിതാ ?കമ്മീഷ|ധനകാര്യ ?കമ്മീഷ|ലോക്പാൽ|ലോകായുക്ത|ഉപഭോക്തൃ|ഉപഭോക്ത|പബ്ലിക് സർവ്വ?ീസ് കമ്മീഷ|ഗാർഹിക|പോക്സോ|കമ്മീഷൻ/,
  "Local government": /പഞ്ചായത്ത|73-ാം|74-ാം|മുനിസിപ്പ|നഗരസഭ|ഗ്രാമ ?സഭ|തദ്ദേശ/,
  "Rivers of India": /ഗംഗ(?!ാധര)|ബ്രഹ്മപുത്ര|സിന്ധു(?!നദീതട)|ഗോദാവരി|കൃഷ്ണ ?നദി|കാവേരി|നർമ്മ?ദ|താപ്തി|യമുന|മഹാനദി|ഝലം|സത്ലജ|സത്ലജ്|പോഷകനദി|ദാമോദർ|കോസി|നദി|നദിയ/,
  "Mountains, plateaus and passes": /ഹിമാലയ|ഹിമാദ്രി|സിവാലിക|ശിവാലിക|കാരക്കോറ|പീഠഭൂമി|പശ്ചിമ ?ഘട്ട|പൂർവ്വ? ?ഘട്ട|ആരവല്ലി|വിന്ധ്യ|ചുരം|ചുരത്ത|കൊടുമുടി|പർവ്വ?ത/,
  "Climate, winds and atmosphere": /മൺസൂൺ|മഴ(?!വ)|ചുഴലി|ട്രോപോസ്ഫിയർ|സ്ട്രാറ്റോ|അയണോ|അന്തരീക്ഷ|ഓസോൺ|കാറ്റ്|കാറ്റു|ഹരിതഗൃഹ|ആർദ്രത|കാലാവസ്ഥ/,
  "Soils, crops and minerals": /മണ്ണ്|മണ്ണിന|മണ്ണിൽ|എക്കൽ|ഖാരിഫ|റാബി|വിളകൾ|വിളയ|റബ്ബർ|കാപ്പി|ചണം|പരുത്തി|കൽക്കരി|ഇരുമ്പയിര|ബോക്സൈറ്റ|ധാതു|പെട്രോളിയ|കൃഷി/,
  "Ports, waterways, railways and roads": /തുറമുഖ|ജലപാത|റെയിൽ|ദേശീയ ?പാത|മെട്രോ|വിമാനത്താവള|വന്ദേ ?ഭാരത|കപ്പൽ ?നിർമ്മാണ|ഹൈവേ/,
  "Five-Year Plans and economy": /പഞ്ചവത്സര|ആസൂത്രണ|ദേശീയ ?വരുമാന|ഹരിത ?വിപ്ലവ|മിശ്ര ?സമ്പദ|പ്രതിശീർഷ|ദാരിദ്ര്യ|ഉദാരവ|ആഗോളവ|സാമ്പത്തിക|നീതി ?ആയോഗ|സമ്പദ്/,
  "RBI, banks and tax": /റിസർവ്വ?് ?ബാങ്ക|ബാങ്ക്|ബാങ്കി|റിപ്പോ(?!ർ)|നികുതി|കറൻസി|നാണയ|പണപ്പെരുപ്പ|ബജറ്റ|ജി\. ?എസ്\. ?ടി|നബാർഡ/,
  "Central government schemes": /പദ്ധതി|യോജന|അഭിയാൻ|മഹാത്മാ ?ഗാന്ധി ദേശീയ ഗ്രാമീണ|തൊഴിലുറപ്പ/,
  "Vitamins and nutrition": /വിറ്റാമിൻ|വൈറ്റമിൻ|ജീവകം|ജീവകത്ത|സ്കർവി|ബെറിബെറി|വിളർച്ച|അനീമിയ|ഗോയിറ്റർ|അപര്യാപ്തത|അഭാവം|അയഡിൻ|പ്രോട്ടീൻ|മാംസ്യ|പോഷക(?!ന)/,
  "Diseases and what causes them": /രോഗം|രോഗങ്ങ|രോഗത്ത|രോഗാണു|ബാക്ടീരിയ|വൈറസ|മലേറിയ|മലമ്പനി|ഡെങ്കി|കോളറ|ക്ഷയ|എലിപ്പനി|വാക്സിൻ|ഫംഗസ|കോവിഡ|ക്യാൻസർ|പ്രമേഹ|എയ്ഡ്സ|നിപ(?!ു)/,
  "Human body": /രക്തം|രക്തത്ത|രക്ത ?ഗ്രൂപ്പ|ഹൃദയ(?!വും)|വൃക്ക|കരൾ|മസ്തിഷ്|അസ്ഥി|പേശി|നാഡി|നാഡീ|ഹോർമോൺ|ഗ്രന്ഥി|ഇൻസുലിൻ|റെറ്റിന|കണ്ണ(?!ൂ)|ശ്വാസകോശ|ത്വക്ക|രാസാഗ്നി|ദഹന|പല്ല|മനുഷ്യ ?ശരീര/,
  "Cells, plants and genetics": /കോശ(?!്)|മൈറ്റോ|ക്രോമസോ|ക്രോമോസോ|ജീൻ|ജനിതക|പ്രകാശ ?സംശ്ലേഷണ|സൈലം|ഫ്ലോയം|ഹരിതക|വർഗ്ഗീകരണ|ഇലക(?!്)|വിത്ത്|വിത്തു|സസ്യ|ഡി\. ?എൻ\. ?എ/,
  "Motion, force and energy": /ബലം|ബലത്ത|ന്യൂട്ട|പ്രവേഗ|ത്വരണ|ആക്കം|ആക്ക ?സംരക്ഷണ|ഗുരുത്വ|ഘർഷണ|ഊർജ്ജ?ം|ഊർജ്ജത്ത|ഗതികോർജ്ജ|സ്ഥിതികോർജ്ജ|ജൂൾ|മർദ്ദ|ജഡത്വ|പാലായന|സാന്ദ്രത|പാസ്കൽ|പ്രവൃത്തിയുടെ/,
  "Light and sound": /പ്രകാശ(?! ?സം)|ലെൻസ|ദർപ്പണ|അപവർത്തന|പ്രതിപതന|മഴവില്ല|പ്രകീർണ്ണന|ശബ്ദ|ആവൃത്തി|പ്രതിധ്വനി|അൾട്രാസോണി|ലേസർ/,
  "Electricity and heat": /വൈദ്യുത ?(പ്രവാഹ|പ്രതിരോധ|ചാർജ|മോട്ടോർ|കാന്ത)|വൈദ്യുതി|ഓം നിയമ|പ്രതിരോധകം|വോൾട്ട|ട്രാൻസ്ഫോമ|ട്രാൻസ്ഫോർമ|കാന്ത|തെർമോമീറ്റർ|താപനില|(?<!പ്ര)താപം|തിളനില|ബാറ്ററി|ഊഷ്മാവ/,
  "Elements, metals and ores": /മൂലക|ലോഹ|അയിര|സങ്കര|പിരിയോഡിക|ആവർത്തന ?പ്പട്ടിക|ആവർത്തനപ്പ|ആറ്റം|ആറ്റത്ത|ആറ്റോമിക|ഇലക്ട്രോൺ|ഐസോടോപ്പ|പ്രോട്ടോൺ|ഹാലൊജൻ|ഹാലോജ|അലസ ?വാതക|ഉത്കൃഷ്ട|ഗ്രാഫൈറ്റ|വജ്ര/,
  "Acids, bases and everyday chemistry": /ആസിഡ|ആൽക്കലി|അമ്ല|ക്ഷാര|സോപ്പ|അപ്പക്കാര|അലക്കുകാര|ലവണ|സംയുക്ത|രാസവള|കാർബൺ ?ഡൈ|ഓക്സൈഡ|തന്മാത്ര|ഉൽപ്രേരക|പ്ലാസ്റ്റിക|പോളിമർ|രാസനാമ|രാസസൂത്ര|രാസപ്രവർത്തന/,
  "Space": /ചന്ദ്രയാ|ആദിത്യ|ഉപഗ്രഹ|ഗഗൻയാൻ|ബഹിരാകാശ|ഐ\. ?എസ്\. ?ആർ\. ?ഒ|(?<!സത്യാ|ആ|വി|സം)ഗ്രഹ(?=ം|ങ്ങ|മ)|സൗരയൂഥ|ചന്ദ്രനിൽ|ചന്ദ്രന്റെ|മംഗൾയാൻ|വിക്ഷേപ/,
  "Sports": /ഒളിമ്പിക|ഒളിംപിക|ലോകകപ്പ|ലോക ?കപ്പ|ക്രിക്കറ്റ|ഫുട്ബോൾ|ഹോക്കി|ടെന്നീസ|അത്?ലറ്റ|മെഡൽ|ട്രോഫി|ഏഷ്യൻ ?ഗെയിംസ|ചെസ്|ബാഡ്മിന്റ|ഖേൽ ?രത്ന|കബഡി|കായിക/,
  "Awards and firsts": /നോബ[േൽ]|നൊബേൽ|ഭാരത ?രത്ന|ഭാരതരത്ന|പത്മ(?!നാഭ)|ജ്ഞാനപീഠ|പുരസ്കാര|പുരസ്ക്കാര|അവാർഡ|സമ്മാന|ആദ്യ ?(വനിത|മലയാളി|ഇന്ത്യക്കാര)|ആദ്യത്തെ (വനിത|മലയാളി|ഇന്ത്യക്കാര)|പ്രഥമ(?! ?ശുശ്രൂഷ)/,
  "Who holds the post": /ചെയർമാൻ|ചെയർപേഴ്സൺ|ചീഫ് ജസ്റ്റിസ|ഇപ്പോഴത്തെ|നിലവിലെ|ഡയറക്ടർ ജനറൽ|മുഖ്യമന്ത്രി|സെക്രട്ടറി ജനറൽ|നിയമിതനായ|നിയമിതയായ|ചുമതലയേറ്റ/,
  "World history": /ഫ്രഞ്ച് ?വിപ്ലവ|ലോക ?മഹായുദ്ധ|ലോകയുദ്ധ|റഷ്യൻ ?വിപ്ലവ|അമേരിക്കൻ ?(വിപ്ലവ|സ്വാതന്ത്ര്യ)|നെപ്പോളിയ|ലെനിൻ|ഹിറ്റ്ലർ|വ്യാവസായിക ?വിപ്ലവ|വ്യവസായ ?വിപ്ലവ|ചൈനീസ് ?വിപ്ലവ|ബോസ്റ്റൺ|മാഗ്നാ|ഉടമ്പടി/,
  "UN and world bodies": /ഐക്യരാഷ്ട്ര|യുനെസ്കോ|ലോകാരോഗ്യ|സാർക്ക|ബ്രിക്സ|ജി ?-? ?20|നാറ്റോ|ആസിയാൻ|ലോകബാങ്ക/,
  "Computer basics and memory": /മെമ്മറി|ഹാർഡ് ?ഡിസ്ക|കീബോർഡ|പ്രിന്റർ|ഓപ്പറേറ്റിംഗ|സോഫ്റ്റ്|ഹാർഡ്വെയർ|കമ്പ്യൂട്ടറി/,
  "Internet, cyber law and safety": /ഇന്റർനെറ്റ|സൈബർ|വിവര ?സാങ്കേതിക|ഫിഷിംഗ|ഹാക്കിംഗ|ഇ-?മെയിൽ|ബ്രൗസർ|സമൂഹ ?മാധ്യമ/,
  "Word, Excel and shortcut keys": /എക്സൽ|സ്പ്രെഡ്/,
  "Environment": /പരിസ്ഥിതി|ജൈവ ?വൈവി|തണ്ണീർത്തട|റാംസർ|മലിനീകരണ|ആവാസ ?വ്യവസ്ഥ|വംശനാശ|റെഡ് ഡാറ്റ|സുസ്ഥിര|ആഗോള ?താപന|ക്യോട്ടോ|പാരീസ് ഉടമ്പടി|കടുവ|ദുരന്ത/,
  "Road safety and vehicles": /വാഹന|ഡ്രൈവിംഗ|ലൈസൻസ|ട്രാഫിക|ഓവർടേക്ക|ബ്രേക്ക|എഞ്ചിൻ|എൻജിൻ|ക്ലച്ച|ഗിയർ/,
  "Fire and first aid": /അഗ്നി(?!പഥ)|തീപിടി|തീ കെടുത്ത|എക്സ്റ്റിംഗ്|പ്രഥമ ?ശുശ്രൂഷ|പൊള്ള|ഒടിവ|എൽ\. ?പി\. ?ജി|രക്ഷാപ്രവർത്തന/,
  "Police and criminal law": /ശിക്ഷാ ?നിയമ|ശിക്ഷ|ന്യായ ?സംഹിത|തെളിവ് ?നിയമ|പോലീസ|അറസ്റ്റ|കുറ്റകൃത്യ|കുറ്റം|കുറ്റവാളി|വാറണ്ട|തടവ|അബ്കാരി/
};
for (const p of STATE_PATTERNS) p.push(STATE_MALAYALAM[p[0]]);
const CENTRAL_PATTERNS = [
  ["Harappa and the Vedic age", /\b(?:harapp|indus valley|mohenjo|rig ?veda|vedic|veda|upanishad|lothal|neolithic|megalith|mesolithic|chalcolithic|palaeolithic)/i],
  ["Buddhism and Jainism", /\b(?:buddh|jain|tirthankar|bodhisattv|sangha|stupa|ajanta|vihara|chaitya|nalanda|mahavira)/i],
  ["Mauryas, Guptas and early kingdoms", /\b(?:maurya|ashoka|asoka|arthashastra|kautilya|gupta|harsha|satavahana|kushan|megasthenes|sangam|chola|pallava|chalukya|rashtrakuta|hiuen|xuanzang|fa.?hien|inscription|pala\b)/i],
  ["Delhi Sultanate and Mughals", /\b(?:sultan|mughal|akbar|babur|aurangzeb|shah ?jahan|jahangir|humayun|khilji|khalji|tughlaq|vijayanagar|krishnadeva|bahmani|sher shah|maratha|shivaji|mansabdar|jagir|iqta|zamindar)/i],
  ["Bhakti, Sufi, temples and arts", /\b(?:bhakti|sufi|kabir|nanak|chishti|alvar|nayanar|temple|dance|painting|raga|gharana|classical (music|dance|language)|festival|sculpture|architect|musician|singer)/i],
  ["British rule: wars, land and trade", /\b(?:east india company|plassey|buxar|permanent settlement|ryotwari|subsidiary alliance|doctrine of lapse|wellesley|dalhousie|clive|hastings|cornwallis|bentinck|anglo.|diwani|indigo|opium|1857|drain of wealth|indenture|curzon|ripon|lytton)/i],
  ["Reform movements", /\b(?:brahmo|arya samaj|ram ?mohan|phule|satyashodhak|ramabai|vidyasagar|prarthana|theosoph|self.respect|justice party|social reform|vivekananda|untouchab|harijan)/i],
  ["Freedom movement and Gandhi", /\b(?:gandhi(?! canal|nagar)|congress|swadeshi|home rule|non.cooperation|quit india|civil disobedience|khilafat|champaran|kheda|rowlatt|simon commission|cripps|cabinet mission|round table|poona pact|swaraj|ghadar|bose|azad hind|muslim league|partition|mountbatten|tilak|bhagat singh|satyagraha)/i],
  ["Acts before 1950", /\b(?:(regulating|pitt|charter|councils?|government of india) act|act,? (of )?(17|18|19[0-4])\d\d|morley|montagu|dyarchy|separate electorate|constituent assembly|vernacular press)/i],
  ["Fundamental rights, duties and principles", /\b(?:fundamental (right|dut)|directive principle|right to (equality|freedom|privacy|property|education)|article (1[2-9]|2\d|3[0-9]|4\d|5[01])\b|writs?\b|habeas|certiorari|mandamus|preamble|secular|liberty)/i],
  ["Parliament and law-making", /\b(?:parliament|lok sabha|rajya sabha|money bill|speaker|ordinance|joint sitting|question hour|adjourn|standing committee|bill\b|legislat|anti.defection|tenth schedule|10th schedule)/i],
  ["President, Governor and ministers", /\b(?:president of india|the president|governor of|governors?\b|council of ministers|prime minister|cabinet|vice.president|emergency|chief minister)/i],
  ["Courts and judges", /\b(?:supreme court|high court|judge|judicia|tribunal|judicial review|lok adalat|contempt|public interest litig)/i],
  ["Centre and States, schedules and areas", /\b(?:federal|union list|state list|concurrent|residuary|(fifth|sixth|seventh|eighth|ninth|5th|6th|7th|8th|9th) schedule|scheduled (area|tribe)|inter.state|zonal council|finance commission|union territor|reorgani)/i],
  ["Panchayats and local bodies", /\b(?:panchayat|gram sabha|73rd|74th|municipal|local (self|government))/i, /\b(?:PESA\b)/],
  ["Elections and constitutional bodies", /\b(?:election|elector|voter|comptroller|attorney general|public service commission|human rights commission|delimitation|political part|national commission)/i, /\b(?:EVM\b|VVPAT\b|NITI\b)/],
  ["RBI, banks and money", /\b(?:reserve bank|repo|monetary|banks?\b(?!.*(river|left|right))|money supply|inflation|liquidity|digital (currency|payment)|bitcoin|price index|bond|insolvency)/i, /\b(?:RBI\b|CRR\b|SLR\b|UPI\b|NBFC\b)/],
  ["Budget, tax and growth", /\b(?:budget|fiscal|deficit|tax(es|ation)?\b|national income|per capita|five.year plan|subsid|disinvest|public debt|capital expend|economic (growth|survey|reform)|unemploy|poverty)/i, /\b(?:GST\b|GDP\b|GNP\b)/],
  ["Demand, supply and markets", /\b(?:demand\b(?!.*(congress|independence|muslim|dominion|province))|supply\b(?=.*(demand|money|price|curve))|elastic|marginal|monopol|perfect(ly)? compet|opportunity cost|consumer (surplus|good)|cost curve|average cost|stock (market|exchange)|shares?\b(?=.*(market|capital|stock)))/i, /\b(?:SEBI\b)/],
  ["World trade and world bodies", /\b(?:world bank|United Nations|balance of payments|foreign (exchange|trade|direct)|export|convention|treaty|summit|european union)/i, /\b(?:WTO\b|IMF\b|UN\b|UNESCO\b|UNICEF\b|WHO(?!M)\b(?= )(?<=(the|by|of) WHO)|G.?20\b|BRICS\b|ASEAN\b|SAARC\b|BIMSTEC\b|SCO\b|NATO\b|QUAD\b|OECD\b|FATF\b|FTA\b)/],
  ["Farming and food security", /\b(?:agricult|farm|crops?\b|kharif|rabi|wheat|rice\b|paddy|pulses|sugarcane|cotton|jute|tea\b|coffee|irrigat|fertili|minimum support|food (security|corporation)|milk|fisher|seeds?\b)/i, /\b(?:MSP\b)/],
  ["Rivers, lakes and dams", /\b(?:rivers?\b|tributar|ganga|brahmaputra|indus|godavari|kaveri|cauvery|narmada|mahanadi|krishna|lakes?\b|dam\b|reservoir|delta|waterfall|canal)/i],
  ["Mountains, rocks and landforms", /\b(?:himalaya|mountain|peaks?\b|plateau|(mountain|hill) ranges?|glaci|volcan|earthquake|(tectonic )?plates?\b(?=.*(tectonic|bound|crust|moving|margin))|rock|igneous|sediment|metamorph|landform|erosion|weathering|karst|desert|ghats|pass\b|interior of the earth|seismic|tsunami)/i],
  ["Climate, winds and rain", /\b(?:monsoon|rainfall|climat|cyclone|atmospher|troposphere|temperature\b(?=.*(scale|body|celsius|kelvin|liquid|gas|melt|boil|critical|heat))|wind\b|winds|humid|insolation|jet stream|el nino|cloud|dew|fog|pressure belt|savanna|taiga|tundra|equatorial)/i],
  ["Oceans, currents and tides", /\b(?:ocean|tides?\b|(current|present) (chairman|president|governor|chief|minister)|salinity|coral|strait|gulf|sea\b|island|continental shelf|harbour|port)/i],
  ["Soils, minerals, industry and transport", /\b(?:soils?\b|laterite|alluvial|mineral|coal|iron ore|bauxite|copper|petroleum|refiner|steel|industr|highway|railway|waterway|corridor|nuclear power|thermal power)/i],
  ["World map", /\b(?:countries (which|that|with|share|border)|following countries|which country|capital (city )?of|border(s|ing)|africa|europe|latin america|central asia|latitude|longitude|time zone|equator|prime meridian|landlocked)/i],
  ["People, census and tribes", /\b(?:census|population|sex ratio|literacy|density\b(?!.*population)|tribe|tribal|migration|urban|demograph|languages?\b(?=.*(famil|spoken|scheduled|classical)))/i],
  ["Parks, animals and plants in the wild", /\b(?:national park|sanctuar|tiger|elephant|biosphere reserve|species\b|endangered|wildlife|bird|mangrove|wetland|ramsar|biodivers|forest)/i, /\b(?:IUCN\b)/],
  ["Climate change and pollution", /\b(?:greenhouse|carbon (dioxide|emission|credit|footprint|captur)|global warming|kyoto|paris agreement|net.zero|pollut|ozone|particulate|acid rain|e-waste|plastic|renewable|solar energy|biofuel|hydrogen|ecosystem|food chain|environment|sustainable)/i, /\b(?:UNFCCC\b|PM ?2\b)/],
  ["Space and new technology", /\b(?:satellite|chandrayaan|(outer )?space (station|mission|agency|shuttle|research|centre|center|walk|day)|spacecraft|space tourist|mars|telescope|galax|black hole|gravitational wave|artificial intelligence|blockchain|quantum|drone|3D print|nano|robot|5G|internet|bluetooth|web 3|cyber|laser|sun\b(?=.*(core|corona|star|planet|surface|distance))|planet|comet|asteroid)/i, /\b(?:ISRO\b|NASA\b|RFID\b)/],
  ["Cells, genes and biotechnology", /\b(?:cells?\b(?!.*(fuel|solar|photo))|gene(s|tics?)?\b|genom|chromosom|mitochond|nucle(us|ic)|ribosome|stem cell|tissue|enzyme|protein|clon)/i, /\b(?:DNA\b|RNA\b|CRISPR\b|Bt )/],
  ["Human body and health", /\b(?:blood|heart|kidney|liver|brain|hormone|insulin|gland|digest|respirat|bone|muscle|nerve|neuron|eyes?\b(?!.*(apple))|vitamin|diet|nutri|obes)/i],
  ["Diseases and vaccines", /\b(?:disease|vaccin|virus(es)?\b(?!.*computer)|viral|bacteri|malaria|tubercul|dengue|hepatitis|cancers?\b(?<!tropic of cancer)|antibiotic|infect|pathogen|covid|zika|immun)/i, /\b(?:HIV\b|AIDS)/],
  ["Plants and animals", /\b(?:plants?\b(?!.*(power|nuclear|steel|thermal))|photosynth|leaf\b|leaves|roots?\b(?=.*(plant|hair|crop|soil|leaf|water))|flower|pollinat|seeds?\b|fruit|animals?\b|mammal|insects?\b|reptile|amphib|fish(es)?\b|vertebrat|kingdom|phylum|fung|algae)/i],
  ["Motion, force and energy", /\b(?:force\b|velocity|accelerat|momentum|gravit|friction|kinetic|potential energy|work done|newton|pressure\b(?<!blood pressure)|density\b(?!.*population)|buoyan|pendulum|speed\b(?=.*(m\/s|km|body|object|light))|weight\b(?=.*(body|object|moon|gravity|fluid|liquid))|power\b|torque)/i],
  ["Light, sound and waves", /\b(?:light(?!ning)(?<!to light)|lens|mirror|refract|reflect|rainbow|dispersion|interference|sound|frequency|wavelength|waves?\b|echo|microscope|optical)/i],
  ["Electricity, magnets and heat", /\b(?:electric|resist|voltage|magnet|transformer|circuit|fuse|heat|thermal|conduct|boil|melting|evaporat|expansion|battery|semiconductor)/i],
  ["Atoms, elements and compounds", /\b(?:atom|electron|proton|neutron|isotope|elements?\b(?=.*(period|table|metal|atomic|symbol|gas|chemical))|valenc|periodic|metals?\b|alloy|ore\b|corros|rust(ing)?\b|carbon\b|graphite|diamond|allotrop|compounds?\b(?=.*(carbon|chemical|formula|organic|ionic|sodium|element))|molecul|ions?\b|ionic|covalent)/i],
  ["Acids, bases and everyday chemistry", /\b(?:acid|pH\b|base|alkali|(common|baking|epsom|sodium|calcium) [a-z]*salts?|salts?\b(?=.*(acid|chemical|solution))|soap|detergent|bleach|baking|plaster|cement|glass\b(?=.*(silic|make|manufactur|chemical))|reaction|oxidi|reduc(ing|tion)|catalys|solutions?\b(?=.*(acid|salt|concentr|solute|pH|sodium|litmus))|mixtures?\b(?=.*(gas|separat|homogen|chemical|metal))|distill|(hard|soft) water)/i],
  ["Defence", /\b(?:army|navy|naval|air force|missile|military|(military|joint|naval|bilateral) exercise|ministry of defence|defence (research|forces|acquisition|service)|INS |aircraft|warship|submarine|tanks?\b|regiment|paramilitary|coast guard|assam rifles|border security|operation [a-z]+(?=.*(army|navy|force|military|rescue|evacu)))/i, /\b(?:DRDO\b|BRO\b)/],
  ["Government schemes and missions", /\b(?:yojana|scheme|mission\b|abhiyan|programme|initiative|portal|pradhan mantri|campaign)/i, /\b(?:MGNREG\b)/],
  ["Books, awards and sports", /\b(?:award|prize|nobel|bharat ratna|author|books?\b(?=.*(author|wrote|written|book))|novels?\b|wrote|olympic|(world|asia|thomas|davis|uber) cup|cricket|football|hockey|tennis|sport|medal|championship|athlet|biograph)/i],
  ["Governance, ideas and rights", /\b(?:democra|justice\b(?=.*(social|theory|natural|idea|rawls|preamble))|equality|sovereign|constitutional|marx|liberal|socialis|citizen|right to information|welfare state|human rights|governance|civil society|rule of law|privacy)/i]
];
// PSC questions may be in Malayalam, so the English explanation written for them is read too (its first sentence; the rest wanders).
const patternText = q => `${q.question} ${q.options[q.answer]} ${q.id.startsWith('psc-') && q.explanation ? q.explanation.replace(/^! /, '').split(/\.(?= [A-Z])/)[0] : ''}`;
// The topic with the most different words in the question; when equal, the one named first in it.
function patternOf(patterns, q) {
  const text = patternText(q);
  let best = '', most = 0, first = 0;
  for (const [name, ...words] of patterns) {
    const hits = words.flatMap(w => [...text.matchAll(new RegExp(w, w.flags + 'g'))]).filter(m => m[0]);
    const n = new Set(hits.map(m => m[0].toLowerCase())).size, at = Math.min(...hits.map(m => m.index));
    if (n > most || n && n === most && at < first) [best, most, first] = [name, n, at];
  }
  return best;
}
// [{ name, questions, papers }], the topics asked in the most papers first.
function countPatterns(patterns, questions) {
  const found = new Map(patterns.map(p => [p[0], []]));
  for (const q of questions) found.get(patternOf(patterns, q))?.push(q);
  return [...found].map(([name, list]) => ({ name, questions: list, papers: new Set(list.map(q => q.id.replace(/-\d+$/, ''))).size }))
    .sort((a, b) => b.papers - a.papers || b.questions.length - a.questions.length);
}
