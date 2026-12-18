// Every word the player reads, keyed by language. The case itself (who, with
// what, why, and where the tap areas are) is in game.js.
//
// To add a language: add its code to `order`, add one block shaped exactly
// like `en`, and run KESTREL_TEXT_CHECK() in the browser console. It lists
// every key that is missing or has the wrong shape, so nothing falls back to
// another language without you noticing.
(function () {
  'use strict';

  // Korean spellings of names and places. Every Korean string below takes
  // them from here so a name cannot be spelled two ways.
  var K = {
    title: '케스트럴 야드의 파편',
    pottery: '케스트럴 야드 도예 공방',
    ilse: '일제',
    ilseFull: '일제 바르가',
    tomas: '토마스',
    tomasFull: '토마스 레이크',
    odile: '오딜',
    odileFull: '오딜 브란트',
    wrenFull: '렌 오카포',
    bas: '바스',
    basFull: '바스 바르가',
    prize: '하버상',
    vase: '왜가리 화병',
    jars: '밀물 항아리',
    anchor: '앵커',
    showroom: '전시실',
    kilnRoom: '가마실',
    plinth: '전시대',
    hatch: '쪽창',
    pole: '창문 장대',
    mallet: '나무망치',
    rake: '가마 갈퀴',
    slip: '흙물',
    cobalt: '코발트 유약'
  };

  window.KESTREL_TEXT = {
    order: ['en', 'ko'],

    en: {
      name: 'English',
      short: 'EN',
      ui: {
        title: 'Shards at Kestrel Yard',
        subtitle: 'A one-room mystery',
        docTitle: 'Shards at Kestrel Yard',
        language: 'Language',
        switchLanguage: function (current, next) { return 'Language: ' + current + '. Switch to ' + next; },
        roomLabel: 'The showroom of Kestrel Yard Pottery',
        panelLabel: 'Case notes',
        close: 'Close',
        notebook: 'Notebook',
        hint: 'Hint',
        accuse: 'Accuse',
        playAgain: 'Play again',
        reopenShort: 'Reopen case',
        reopen: 'Reopen the case',
        lookAtRoom: 'Look at the room',
        count: function (found, total) { return 'Clues ' + found + '/' + total; },
        livesLabel: function (left) { return left + ' accusation' + (left === 1 ? '' : 's') + ' left'; },
        examine: function (label) { return 'Examine ' + label; },
        tagAdded: 'Added to the notebook.',
        tagAlready: 'Already in the notebook.',
        tagEnough: 'You have enough to make an accusation.',
        idleStartTitle: 'Look around',
        idleStart: 'Tap or click anything in the room that looks out of place. Every clue goes into your notebook.',
        idleMoreTitle: 'Keep looking',
        idleMore: function (found, total) { return 'You have ' + found + ' of ' + total + ' clues. Read them in the notebook, then accuse when the pieces fit.'; },
        idleWonTitle: 'Case closed',
        idleWon: 'Tomas Reyk broke the Heron Vase. Open the notebook to read the casework again.',
        idleColdTitle: 'Case gone cold',
        idleCold: 'Three wrong accusations. Reopen the case to try again.',
        hintNoneTitle: 'Nothing left to find',
        hintNone: 'Every clue in the room is in your notebook. The answer is in how they fit together.',
        introLead: 'Kestrel Yard Pottery, 7:20 in the morning. Ilse Varga\'s Heron Vase was due on its plinth for the Harbour Prize judging at noon. It is on the showroom floor in pieces.',
        introPeople: 'Ilse was on the night train home from a fair. Four people were in or near the building yesterday, and each has told you where they were.',
        introRules: 'Examine the room, read your notebook, then name who broke the vase, with what, and why. You may accuse three times. After that the case goes cold.',
        begin: 'Begin the investigation',
        loading: 'Opening the case file…',
        howItFits: 'How it fits',
        statements: 'Statements',
        cluesHeading: function (found, total) { return 'Clues (' + found + ' of ' + total + ')'; },
        notebookEmpty: 'Nothing yet. Close the notebook and examine the room.',
        notebookMissing: function (missing) { return missing + ' more to find in the room. The Hint button points at one.'; },
        accusation: 'Accusation',
        notYet: function (found) { return 'Not yet. Nobody will listen to an accusation built on ' + found + ' clue' + (found === 1 ? '' : 's') + '.'; },
        findMore: function (need) { return 'Find ' + need + ' more in the room first.'; },
        accusationsLeft: function (left) { return 'Accusations left: ' + left + '. A wrong one costs you one.'; },
        askWho: 'Who broke the vase?',
        askWhat: 'With what?',
        askWhy: 'Why?',
        submit: 'Make the accusation',
        verdict: function (right) {
          return 'That does not hold up. ' + (right === 0 ? 'None' : right === 1 ? 'Only one' : 'Two') +
            ' of the three parts ' + (right === 1 ? 'fits' : 'fit') + ' the evidence.';
        },
        wonTitle: 'Case closed',
        starsLabel: function (left, max) { return left + ' of ' + max + ' stars'; },
        wonLead: function (rank, found, total) { return rank + '. You found ' + found + ' of ' + total + ' clues.'; },
        coldTitle: 'The case goes cold',
        coldLead: 'Three accusations, and none of them held. Ilse thanks you for your time and sweeps up the shards herself.',
        coldBody: 'The answer is still in the room. Reopen the case and read the clues against the four statements: one of them is true in a way its speaker did not intend.'
      },
      // Index is the number of accusations left when the case is solved.
      ranks: ['', 'Got there in the end', 'Sharp eye', 'Flawless casework'],
      clues: {
        shards: { label: 'the broken vase', title: 'The Heron Vase',
          text: 'Even walls, a clean ring, well fired: a sound pot, not one that cracked by itself. One shoulder shard carries a crescent-shaped dent with a fleck of green enamel pressed into it. The vase was struck. There is no ash or soot on any piece.' },
        floor: { label: 'the floor', title: 'The washed floor',
          text: 'Odile washed the boards with slip water at six, and it dried into a pale film that takes every footprint. One track comes in from the door and stops three paces short of the plinth: Odile, this morning. Nobody stood near the vase after six.' },
        pole: { label: 'the long pole', title: 'The window pole',
          text: 'It belongs on the two hooks under the high window. Instead it leans here by the hatch. The green enamel on its brass hook is freshly chipped, and the grip has a smear of blue glaze, still tacky. It is taller than a door and reaches a long way.' },
        hatch: { label: 'the hatch', title: 'The kiln room hatch',
          text: 'A serving hatch into the kiln room, about three paces from the plinth. The sill has a fresh scrape, as if something long rested and slid on it, and a blue thumbprint beside it. The kiln room has its own door to the yard.' },
        chart: { label: 'the chart recorder', title: 'The kiln chart',
          text: 'The recorder draws last night\'s firing on a paper disc. The line is smooth except for one sharp jolt at 8:50 pm, as if something heavy hit the floorboards. The recorder is bolted to the same boards the plinth stands on.' },
        shelf: { label: 'the glaze shelf', title: 'The glaze shelf',
          text: 'Ilse\'s and Odile\'s tubs are whites and ash greens. The only blue in the building is one bucket of cobalt, labelled "T. REYK - TIDE JARS". Its lid is off, with fresh blue drips down the side.' },
        letter: { label: 'the letter', title: 'A letter on the desk',
          text: 'From the Harbour Prize committee: "Two finalists remain, I. Varga (Heron Vase) and T. Reyk (Tide Jars). Judging is at noon tomorrow. A finalist with no piece on the plinth is withdrawn, and the prize and the museum commission go to the other."' },
        folder: { label: 'the folder', title: 'The insurance folder',
          text: 'Bas\'s paperwork for insuring the vase. The form is filled in, but the cover line reads "In force from noon on the day of judging." Last night the vase was not insured for a penny. Nobody gets paid for these shards.' },
        glove: { label: 'the glove', title: 'A grey glove',
          text: 'Kid leather, monogrammed W.O. It is stuck down under the dried slip film, and the film over it is unbroken. It was already on the floor when Odile washed at six, so it was dropped during the afternoon.' },
        rack: { label: 'the tool rack', title: 'The tool rack',
          text: 'The wedging mallet hangs in its place with a cobweb running from head to peg: nobody has lifted it in days. The kiln rake is furred with grey ash that comes off on a fingertip, and it is no longer than a forearm.' },
        note: { label: 'the pinboard', title: 'A note on the pinboard',
          text: 'Ilse\'s handwriting: "Odile, we must talk about your future here." It reads like a dismissal until you unfold the rest: "I want your name on the door next to mine by spring. Say yes." Dated yesterday, and already opened.' }
      },
      suspects: {
        odile: { name: 'Odile Brandt', role: 'Apprentice',
          says: 'I washed the floor at six, locked the showroom and went home. I unlocked at seven this morning, saw the pieces and did not go a step closer.' },
        tomas: { name: 'Tomas Reyk', role: 'Potter who shares the studio',
          says: 'I was in the kiln room until nine, alone, glazing and loading my jars. Then I left by the yard door. I never set foot in the showroom.' },
        wren: { name: 'Wren Okafor', role: 'Gallery owner',
          says: 'I came by in the afternoon to look at the vase and left before six. I lost a glove somewhere yesterday, come to think of it.' },
        bas: { name: 'Bas Varga', role: 'Ilse\'s nephew, keeps the books',
          says: 'I brought the insurance forms over after lunch and left them on the desk. I was at the quiz at the Anchor from eight until closing.' }
      },
      weapons: {
        mallet: 'The wedging mallet',
        pole: 'The window pole',
        rake: 'The kiln rake',
        hands: 'A push by hand'
      },
      motives: {
        insurance: 'To collect the insurance',
        revenge: 'Revenge for being dismissed',
        prize: 'To win the Harbour Prize by default',
        flaw: 'To hide a flaw in the vase'
      },
      solution: [
        'Tomas Reyk broke the Heron Vase with the window pole, to win the Harbour Prize by default.',
        'The washed floor shows nobody came within three paces of the plinth after six, so the vase was struck from a distance. Only the window pole reaches that far. It was off its hooks, and the chip in its green enamel matches the fleck in the dent on the shards. The mallet was cobwebbed and the short kiln rake would have left ash.',
        'The pole was worked through the hatch: the sill is scraped and carries a blue thumbprint, and the grip is smeared with wet cobalt. Tomas is the only one who uses blue. The kiln chart puts the crash at 8:50 pm, when by his own statement he was alone in the kiln room. "I never set foot in the showroom" was true. He did not need to.',
        'The committee\'s letter gives the reason: a finalist with nothing on the plinth is withdrawn, and the prize goes to the other finalist, T. Reyk.',
        'The rest led nowhere. The glove lay under the unbroken film, so it was dropped before six. The insurance was not in force until noon. Ilse\'s note to Odile was an offer of partnership, not a dismissal.'
      ]
    },

    // Korean. Narration, interface and statements are all in 합쇼체
    // ("-습니다"); only Ilse's handwritten note to her apprentice is informal.
    ko: {
      name: '한국어',
      short: '한국어',
      ui: {
        title: K.title,
        subtitle: 'Shards at Kestrel Yard · 방 하나에서 푸는 추리',
        docTitle: K.title + ' · Shards at Kestrel Yard',
        language: '언어',
        switchLanguage: function (current, next) { return '지금 언어: ' + current + '. 누르면 바뀔 언어: ' + next; },
        roomLabel: K.pottery + '의 ' + K.showroom,
        panelLabel: '사건 기록',
        close: '닫기',
        notebook: '수첩',
        hint: '힌트',
        accuse: '범인 지목',
        playAgain: '다시 하기',
        reopenShort: '재수사',
        reopen: '재수사 시작',
        lookAtRoom: K.showroom + ' 둘러보기',
        count: function (found, total) { return '단서 ' + found + '/' + total; },
        livesLabel: function (left) { return '지목할 기회 ' + left + '번 남음'; },
        examine: function (label) { return label + ' 살펴보기'; },
        tagAdded: '수첩에 적었습니다.',
        tagAlready: '이미 수첩에 적어 둔 단서입니다.',
        tagEnough: '이제 범인을 지목할 수 있습니다.',
        idleStartTitle: '둘러보십시오',
        idleStart: K.showroom + '에서 어딘가 이상해 보이는 것을 눌러 살펴보십시오. 찾아낸 단서는 모두 수첩에 적힙니다.',
        idleMoreTitle: '계속 살펴보십시오',
        idleMore: function (found, total) { return '단서 ' + total + '개 가운데 ' + found + '개를 찾았습니다. 수첩에서 다시 읽어 보고, 앞뒤가 맞아떨어지면 범인을 지목하십시오.'; },
        idleWonTitle: '사건 해결',
        idleWon: K.vase + '을 깬 사람은 ' + K.tomasFull + '입니다. 수첩을 열면 사건의 전말을 다시 읽을 수 있습니다.',
        idleColdTitle: '미궁에 빠진 사건',
        idleCold: '세 번의 지목이 모두 빗나갔습니다. 재수사로 다시 도전하십시오.',
        hintNoneTitle: '더 찾을 것이 없습니다',
        hintNone: K.showroom + '의 단서는 모두 수첩에 있습니다. 답은 단서들이 서로 맞물리는 자리에 있습니다.',
        introLead: K.pottery + ', 아침 7시 20분. ' + K.ilseFull + '의 ‘' + K.vase + '’은 오늘 정오 ' + K.prize + ' 심사 때 ' + K.plinth + ' 위에 놓여 있어야 했습니다. 지금 그 화병은 ' + K.showroom + ' 바닥에 산산조각이 나 있습니다.',
        introPeople: K.ilse + '는 박람회를 마치고 밤 기차로 돌아오는 길이었습니다. 어제 이 건물 안팎에 있었던 사람은 넷입니다. 저마다 어디에 있었는지는 이미 진술을 받아 두었습니다.',
        introRules: K.showroom + '을 살피고 수첩을 읽은 다음, 누가, 무엇으로, 왜 화병을 깼는지 밝히십시오. 범인을 지목할 기회는 세 번입니다. 기회를 다 쓰면 사건은 미궁에 빠집니다.',
        begin: '수사 시작',
        loading: '사건 파일을 여는 중입니다…',
        howItFits: '사건의 전말',
        statements: '진술',
        cluesHeading: function (found, total) { return '단서 (' + total + '개 중 ' + found + '개)'; },
        notebookEmpty: '아직 없습니다. 수첩을 닫고 ' + K.showroom + '을 살펴보십시오.',
        notebookMissing: function (missing) { return K.showroom + '에 단서가 ' + missing + '개 더 있습니다. 힌트 버튼이 그중 하나를 짚어 줍니다.'; },
        accusation: '범인 지목',
        notYet: function (found) { return '아직 이릅니다. 단서 ' + found + '개만으로는 누구도 귀를 기울이지 않습니다.'; },
        findMore: function (need) { return '먼저 ' + K.showroom + '에서 ' + need + '개를 더 찾으십시오.'; },
        accusationsLeft: function (left) { return '남은 기회는 ' + left + '번입니다. 틀리면 한 번이 줄어듭니다.'; },
        askWho: '누가 화병을 깼습니까?',
        askWhat: '무엇으로 깼습니까?',
        askWhy: '왜 깼습니까?',
        submit: '지목합니다',
        verdict: function (right) {
          return '앞뒤가 맞지 않습니다. 세 가지 가운데 증거와 맞는 것은 ' +
            (right === 0 ? '하나도 없습니다.' : right === 1 ? '하나뿐입니다.' : '둘입니다.');
        },
        wonTitle: '사건 해결',
        starsLabel: function (left, max) { return '별 ' + max + '개 중 ' + left + '개'; },
        wonLead: function (rank, found, total) { return rank + '. 단서 ' + total + '개 가운데 ' + found + '개를 찾았습니다.'; },
        coldTitle: '사건은 미궁 속으로',
        coldLead: '세 번을 지목했지만 어느 것도 들어맞지 않았습니다. ' + K.ilse + '는 수고했다는 인사를 건네고 손수 파편을 쓸어 담습니다.',
        coldBody: '답은 아직 ' + K.showroom + '에 있습니다. 재수사를 시작해 단서를 네 사람의 진술과 맞대어 보십시오. 그중 하나는 말한 사람이 뜻한 것과는 다른 의미에서 참말입니다.'
      },
      ranks: ['', '끝내 밝혀낸 진실', '예리한 눈썰미', '빈틈없는 수사'],
      clues: {
        shards: { label: '깨진 화병', title: K.vase,
          text: '두께가 고르고, 두드리면 맑은 소리가 나며, 잘 구워졌습니다. 저절로 금이 갈 그릇이 아닙니다. 어깨 쪽 파편 하나에 초승달 모양으로 찍힌 자국이 있고, 거기에 초록색 에나멜 조각이 박혀 있습니다. 화병은 무언가에 맞아 깨진 것입니다. 어느 파편에도 재나 그을음은 묻어 있지 않습니다.' },
        floor: { label: '바닥', title: K.slip + '로 닦은 바닥',
          text: K.odile + '이 어제 저녁 6시에 ' + K.slip + '로 마룻바닥을 닦았고, 그것이 마르면서 뿌연 막이 되어 발자국이 고스란히 남습니다. 발자국은 한 줄뿐입니다. 문에서 들어와 ' + K.plinth + '를 세 걸음 앞두고 멈췄습니다. 오늘 아침 ' + K.odile + '의 것입니다. 어제 저녁 6시 이후로 화병 가까이에 선 사람은 아무도 없습니다.' },
        pole: { label: '긴 장대', title: K.pole,
          text: '원래는 높은 창 아래 걸이 두 개에 걸어 두는 물건입니다. 그런데 지금은 여기 ' + K.hatch + ' 옆에 기대어 서 있습니다. 끝에 달린 놋쇠 갈고리에 입힌 초록색 에나멜이 갓 떨어져 나갔고, 손잡이에는 파란 유약이 아직 끈적한 채로 묻어 있습니다. 문 높이보다 길어서 꽤 먼 곳까지 닿습니다.' },
        hatch: { label: K.hatch, title: K.kilnRoom + ' ' + K.hatch,
          text: K.kilnRoom + '로 통하는 작은 ' + K.hatch + '으로, ' + K.plinth + '에서 세 걸음쯤 떨어져 있습니다. 창턱에는 긴 물건을 걸쳐 놓고 밀었던 듯 새로 긁힌 자국이 있고, 그 옆에 파란 엄지 지문이 찍혀 있습니다. ' + K.kilnRoom + '에는 마당으로 나가는 문이 따로 있습니다.' },
        chart: { label: '기록계', title: '가마 기록지',
          text: '기록계가 어젯밤 가마를 땐 과정을 둥근 종이에 선으로 그려 놓았습니다. 선은 매끄럽게 이어지다가 저녁 8시 50분에 딱 한 번 크게 튀었습니다. 무거운 것이 마룻바닥에 떨어진 듯한 흔들림입니다. 기록계는 ' + K.plinth + '가 놓인 바로 그 마룻바닥에 볼트로 고정되어 있습니다.' },
        shelf: { label: '유약 선반', title: '유약 선반',
          text: K.ilse + '와 ' + K.odile + '의 유약 통은 흰색과 잿빛 도는 녹색뿐입니다. 이 건물에 파란색이라고는 ' + K.cobalt + ' 한 통이 전부이고, 통에는 ‘' + K.tomasFull + ' · ' + K.jars + '’라고 적혀 있습니다. 뚜껑이 열려 있고, 통 옆면으로 파란 유약이 갓 흘러내렸습니다.' },
        letter: { label: '편지', title: '책상 위의 편지',
          text: K.prize + ' 심사위원회가 보낸 편지입니다. “최종 후보는 ' + K.ilseFull + '(' + K.vase + ')와 ' + K.tomasFull + '(' + K.jars + ') 두 사람입니다. 심사는 내일 정오입니다. ' + K.plinth + '에 작품을 올리지 못한 후보는 탈락하며, 상과 박물관 작품 의뢰는 남은 후보에게 돌아갑니다.”' },
        folder: { label: '서류철', title: '보험 서류철',
          text: K.bas + '가 준비한 화병 보험 서류입니다. 신청서는 다 채워져 있지만, 보장 기간 칸에는 ‘심사 당일 정오부터 효력 발생’이라고 적혀 있습니다. 어젯밤 화병은 한 푼어치도 보험에 들어 있지 않았습니다. 이 파편으로 보험금을 받을 사람은 없습니다.' },
        glove: { label: '장갑', title: '회색 장갑',
          text: '부드러운 염소 가죽 장갑으로, 머리글자 W.O.가 새겨져 있습니다. 화랑 주인 ' + K.wrenFull + '(Wren Okafor)의 것입니다. 장갑은 말라붙은 ' + K.slip + ' 막 아래에 붙어 있고, 그 위를 덮은 막에는 깨진 데가 없습니다. ' + K.odile + '이 저녁 6시에 바닥을 닦을 때 이미 떨어져 있었다는 뜻이니, 어제 오후에 흘린 것입니다.' },
        rack: { label: '도구 걸이', title: '도구 걸이',
          text: '흙을 다질 때 쓰는 ' + K.mallet + '는 제자리에 걸려 있고, 망치 머리에서 걸이 못까지 거미줄이 쳐져 있습니다. 며칠째 아무도 손대지 않은 것입니다. ' + K.rake + '에는 회색 재가 뽀얗게 앉아 손끝만 대도 묻어나고, 길이는 팔뚝 하나를 넘지 않습니다.' },
        note: { label: '게시판', title: '게시판의 쪽지',
          text: K.ilse + '의 글씨입니다. “' + K.odile + ', 이 공방에서의 네 앞날을 두고 이야기 좀 해야겠어.” 해고 통보처럼 읽히지만, 접힌 아래쪽을 펴면 이렇게 이어집니다. “봄이 오기 전에 문에 내 이름과 나란히 네 이름을 걸고 싶어. 그러겠다고 해 줘.” 날짜는 어제이고, 이미 누군가 펴서 읽은 쪽지입니다.' }
      },
      suspects: {
        odile: { name: K.odileFull, role: '견습생',
          says: '저녁 6시에 바닥을 닦고 ' + K.showroom + ' 문을 잠근 뒤 집에 갔습니다. 오늘 아침 7시에 문을 열었다가 파편을 보고는 한 발짝도 더 다가가지 않았습니다.' },
        tomas: { name: K.tomasFull, role: '공방을 함께 쓰는 도예가',
          says: '밤 9시까지 ' + K.kilnRoom + '에 혼자 있었습니다. 항아리에 유약을 입혀 가마에 넣었습니다. 그러고는 마당 쪽 문으로 나갔습니다. ' + K.showroom + '에는 발 한 번 들이지 않았습니다.' },
        wren: { name: K.wrenFull, role: '화랑 주인',
          says: '오후에 화병을 보러 들렀다가 저녁 6시가 되기 전에 나왔습니다. 그러고 보니 어제 어디선가 장갑 한 짝을 잃어버렸습니다.' },
        bas: { name: K.basFull, role: K.ilse + '의 조카, 장부 담당',
          says: '점심을 먹고 보험 서류를 가져와 책상 위에 두고 나왔습니다. 저녁 8시부터 문 닫을 때까지는 술집 ‘' + K.anchor + '’의 퀴즈 대회에 있었습니다.' }
      },
      weapons: {
        mallet: K.mallet,
        pole: K.pole,
        rake: K.rake,
        hands: '손으로 밀기'
      },
      motives: {
        insurance: '보험금을 타려고',
        revenge: '해고당한 앙갚음으로',
        prize: K.prize + '을 부전승으로 차지하려고',
        flaw: '화병의 흠을 감추려고'
      },
      solution: [
        K.tomasFull + '가 ' + K.pole + '로 ' + K.vase + '을 깼습니다. ' + K.prize + '을 부전승으로 차지하기 위해서였습니다.',
        K.slip + '로 닦은 바닥을 보면 어제 저녁 6시 이후 ' + K.plinth + '에서 세 걸음 안으로 들어온 사람이 없습니다. 화병은 멀리서 맞은 것입니다. 그만큼 멀리 닿는 물건은 ' + K.pole + '뿐입니다. 장대는 걸이에서 내려와 있었고, 놋쇠 갈고리에서 떨어져 나간 초록색 에나멜은 파편의 찍힌 자국에 박힌 조각과 맞아떨어집니다. ' + K.mallet + '에는 거미줄이 쳐져 있었고, 짧은 ' + K.rake + '를 썼다면 재가 묻었을 것입니다.',
        '범인은 ' + K.hatch + '으로 장대를 내밀었습니다. 창턱이 긁혀 있고 파란 엄지 지문이 찍혀 있으며, 손잡이에는 마르지 않은 ' + K.cobalt + '이 묻어 있습니다. 파란 유약을 쓰는 사람은 ' + K.tomas + '뿐입니다. 가마 기록지는 화병이 떨어진 시각을 저녁 8시 50분으로 가리키는데, 본인의 진술대로라면 그때 그는 ' + K.kilnRoom + '에 혼자 있었습니다. “' + K.showroom + '에는 발 한 번 들이지 않았습니다”라는 말은 사실이었습니다. 들어갈 필요가 없었던 것입니다.',
        '이유는 심사위원회의 편지에 있습니다. ' + K.plinth + '에 작품을 올리지 못한 후보는 탈락하고, 상은 남은 후보인 ' + K.tomasFull + '에게 돌아갑니다.',
        '나머지는 막다른 길이었습니다. 장갑은 깨진 데 없는 ' + K.slip + ' 막 아래에 있었으니 저녁 6시 전에 떨어진 것입니다. 보험은 심사 당일 정오가 되어야 효력이 생깁니다. ' + K.ilse + '가 ' + K.odile + '에게 남긴 쪽지는 해고 통보가 아니라 동업 제안이었습니다.'
      ]
    }
  };

  // Returns a list of problems: keys missing from a language, extra keys, a
  // text where a function should be (or the reverse), empty strings, lists of
  // different lengths. An empty list means every language is complete.
  window.KESTREL_TEXT_CHECK = function () {
    var T = window.KESTREL_TEXT;
    var base = T.order[0];
    var problems = [];
    function kind(v) { return Array.isArray(v) ? 'list' : typeof v; }
    function walk(a, b, path, lang) {
      if (kind(a) !== kind(b)) { problems.push(lang + ': ' + path + ' should be a ' + kind(a) + ', is ' + kind(b)); return; }
      if (kind(a) === 'string') {
        // ranks[0] is never shown; every other text must say something.
        if (a && !b) problems.push(lang + ': ' + path + ' is empty');
      } else if (kind(a) === 'function') {
        if (a.length !== b.length) problems.push(lang + ': ' + path + ' takes ' + b.length + ' values, not ' + a.length);
        var out = b(1, 2, 3);
        if (typeof out !== 'string' || !out) problems.push(lang + ': ' + path + ' does not return text');
      } else if (kind(a) === 'list') {
        if (a.length !== b.length) problems.push(lang + ': ' + path + ' has ' + b.length + ' entries, not ' + a.length);
        for (var i = 0; i < Math.min(a.length, b.length); i++) walk(a[i], b[i], path + '[' + i + ']', lang);
      } else {
        var k;
        for (k in a) {
          if (!(k in b)) problems.push(lang + ': ' + path + '.' + k + ' is missing');
          else walk(a[k], b[k], path + '.' + k, lang);
        }
        for (k in b) if (!(k in a)) problems.push(lang + ': ' + path + '.' + k + ' is not in ' + base);
      }
    }
    T.order.forEach(function (lang) {
      if (!T[lang]) { problems.push(lang + ': no text block'); return; }
      if (lang !== base) walk(T[base], T[lang], lang, lang);
    });
    return problems;
  };
}());
