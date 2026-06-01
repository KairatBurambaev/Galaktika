const TEST_NAME = "Н.Н. Павлова, Л.Г. Руденко. ЭКСПРЕСС-ДИАГНОСТИКА. В ДЕТСКОМ САДУ.";
const TEST_METHOD_AGE = "для детей 6-7 лет";

const appState = {
  childId: null,
  resultId: null,
  readonly: false,
  currentSummary: null,
  methodAge: TEST_METHOD_AGE,
};

const subtests = [
  {
    id: 1,
    title: 'Субтест 1. "Лесенка"',
    domain: "Личностная готовность",
    scored: false,
    options: [
      {
        key: "А",
        text: "6-7",
        level: "high",
        result: "Высокий уровень самооценки",
      },
      {
        key: "Б",
        text: "4-5",
        level: "medium",
        result: "Средний уровень самооценки",
      },
      {
        key: "В",
        text: "1-3",
        level: "low",
        result: "Низкий уровень самооценки",
      },
    ],
  },
  {
    id: 2,
    title: 'Субтест 2. "Вырежи круг"',
    domain: "Тонкая моторика пальцев рук",
    scored: true,
    options: [
      {
        key: "А",
        text: "Линии контура достаточно плавные, ни разу не вышел за обозначенные пределы",
        score: 2,
        level: "high",
        result: "Соответствует возрасту уровень развития тонкой моторики пальцев рук",
      },
      {
        key: "Б",
        text: "Ни разу не вышел за обозначенные пределы, но линии недостаточно плавные",
        score: 1,
        level: "medium",
        result: "Средний уровень развития тонкой моторики пальцев рук",
      },
      {
        key: "В",
        text: "Не справился с заданием",
        score: 0,
        level: "low",
        result: "Сниженный уровень развития тонкой моторики пальцев рук",
      },
    ],
  },
  {
    id: 3,
    title: 'Субтест 3. "Домик"',
    domain: "Внимание",
    scored: true,
    options: [
      {
        key: "А",
        text: "Образец скопирован верно, без ошибок",
        score: 2,
        level: "high",
        result:
          "Соответствуют возрасту умения ориентироваться на образец и точно копировать, а также уровень произвольного внимания, пространственного восприятия, сенсомоторной координации и тонкой моторики руки.",
      },
      {
        key: "Б",
        text: "Допускает 3 ошибки",
        score: 1,
        level: "medium",
        result:
          "Средний уровень умения ориентироваться на образец и точно копировать, а также произвольного внимания, пространственного восприятия, сенсомоторной координации и тонкой моторики руки.",
      },
      {
        key: "В",
        text: "Более 3 ошибок",
        score: 0,
        level: "low",
        result:
          "Низкий уровень умения ориентироваться на образец и точно копировать, а также произвольного внимания, пространственного восприятия, сенсомоторной координации и тонкой моторики руки.",
      },
    ],
  },
  {
    id: 4,
    title: 'Субтест 4. "10 слов"',
    domain: "Память",
    scored: true,
    options: [
      {
        key: "А",
        text: "8-10 слов",
        score: 2,
        level: "high",
        result: "Высокий уровень развития слуховой кратковременной памяти",
      },
      {
        key: "Б",
        text: "5-7 слов",
        score: 1,
        level: "medium",
        result: "Средний уровень развития слуховой кратковременной памяти",
      },
      {
        key: "В",
        text: "0-4 слова",
        score: 0,
        level: "low",
        result: "Низкий уровень развития слуховой кратковременной памяти",
      },
    ],
  },
  {
    id: 5,
    title: 'Субтест 5. "Закончи предложение"',
    domain: "Словесно-логическое мышление",
    scored: true,
    options: [
      {
        key: "А",
        text: "Уловил причинно-следственные связи и построил предложения грамматически верно 3 раза",
        score: 2,
        level: "high",
        result: "Соответствует возрасту умение вычленять причинно-следственные связи в предложении",
      },
      {
        key: "Б",
        text: "Отвечает верно в двух случаях",
        score: 1,
        level: "medium",
        result: "Средний уровень умения вычленять причинно-следственные связи в предложении",
      },
      {
        key: "В",
        text: "Не справился с заданием или отвечает только в одном случае",
        score: 0,
        level: "low",
        result: "Сниженный уровень умения вычленять причинно-следственные связи в предложении",
      },
    ],
  },
  {
    id: 6,
    title: 'Субтест 6. "4-й лишний"',
    domain: "Мышление",
    scored: true,
    options: [
      {
        key: "А",
        text: "Правильно выделяет в 5-6 вариантах и правильно объясняет свой выбор",
        score: 2,
        level: "high",
        result: "Соответствует возрасту уровень развития логического мышления, умения обобщать и анализировать",
      },
      {
        key: "Б",
        text: "Правильно выделяет, но не может объяснить свой выбор",
        score: 1,
        level: "medium",
        result: "Средний уровень развития логического мышления, умения обобщать и анализировать",
      },
      {
        key: "В",
        text: "Не справился с заданием",
        score: 0,
        level: "low",
        result: "Сниженный уровень развития логического мышления, умения обобщать и анализировать",
      },
    ],
  },
  {
    id: 7,
    title: 'Субтест 7. "Последовательные картинки"',
    domain: "Словесно-логическое мышление",
    scored: true,
    options: [
      {
        key: "А",
        text: "Самостоятельно правильно и логично объясняет последовательность картинок и составляет связный рассказ",
        score: 2,
        level: "high",
        result:
          "Соответствует возрасту способность устанавливать причинно-следственные зависимости в наглядной ситуации, делать обобщения, составлять рассказ по серии последовательных картинок.",
      },
      {
        key: "Б",
        text: "Ошибается в последовательности, но исправляет ошибку",
        score: 1,
        level: "medium",
        result:
          "Средний уровень развития способности устанавливать причинно-следственные зависимости в наглядной ситуации, делать обобщения, составлять рассказ по серии последовательных картинок.",
      },
      {
        key: "В",
        text: "Нарушает последовательность, не видит ошибок. Рассказ сводится к описанию отдельных деталей",
        score: 0,
        level: "low",
        result:
          "Сниженный уровень развития способности устанавливать причинно-следственные зависимости в наглядной ситуации, делать обобщения, составлять рассказ по серии последовательных картинок.",
      },
    ],
  },
  {
    id: 8,
    title: 'Субтест 8. "Найди недостающий"',
    domain: "Логическое мышление",
    scored: true,
    options: [
      {
        key: "А",
        text: "Верно находит закономерности по двум признакам и обосновывает свой выбор",
        score: 2,
        level: "high",
        result: "Соответствует возрасту умение выявлять закономерности и обосновать свой выбор",
      },
      {
        key: "Б",
        text: "Находит закономерность только по одному признаку",
        score: 1,
        level: "medium",
        result: "Средний уровень умения выявлять закономерности и обосновать свой выбор",
      },
      {
        key: "В",
        text: "Не справляется с заданием",
        score: 0,
        level: "low",
        result: "Сниженный уровень умения выявлять закономерности и обосновать свой выбор",
      },
    ],
  },
  {
    id: 9,
    title: 'Субтест 9. "Рисунок человека"',
    domain: "Образные и пространственные представления",
    scored: true,
    options: [
      {
        key: "А",
        text: "Рисунок похож на образец 1-2",
        score: 2,
        level: "high",
        result: "Соответствует возрасту уровень развития образных и пространственных представлений",
      },
      {
        key: "Б",
        text: "Рисунок похож на образец 3-4",
        score: 1,
        level: "medium",
        result: "Средний уровень развития образных и пространственных представлений",
      },
      {
        key: "В",
        text: "Рисунок похож на образец 5-6",
        score: 0,
        level: "low",
        result: "Сниженный уровень развития образных и пространственных представлений",
      },
    ],
  },
  {
    id: 10,
    title: 'Субтест 10. "Разрезные картинки"',
    domain: "Восприятие",
    scored: true,
    options: [
      {
        key: "А",
        text: "Узнает по частям картинки и собирает их самостоятельно",
        score: 2,
        level: "high",
        result:
          "Соответствует возрасту сформированность наглядно-образных представлений, способности воссоздания целого на основе зрительного соотнесения частей.",
      },
      {
        key: "Б",
        text: "Не может определить, что нарисовано на картинках, с помощью проб собирает картинки",
        score: 1,
        level: "medium",
        result:
          "Средний уровень сформированности наглядно-образных представлений, способности воссоздания целого на основе зрительного соотнесения частей.",
      },
      {
        key: "В",
        text: "Не справляется с заданием",
        score: 0,
        level: "low",
        result:
          "Сниженный уровень сформированности наглядно-образных представлений, способности воссоздания целого на основе зрительного соотнесения частей.",
      },
    ],
  },
  {
    id: 11,
    title: 'Субтест 11. "На что это похоже"',
    domain: "Воображение",
    scored: true,
    options: [
      {
        key: "А",
        text: "Называет 9 ассоциаций: по 3 на каждый рисунок",
        score: 2,
        level: "high",
        result: "Соответствует возрасту уровень развития воображения, оригинальности и гибкости мышления",
      },
      {
        key: "Б",
        text: "Называет по 2 ассоциации на каждую картинку",
        score: 1,
        level: "medium",
        result: "Средний уровень развития воображения, оригинальности и гибкости мышления",
      },
      {
        key: "В",
        text: "Не понял задание или назвал по 1 ассоциации",
        score: 0,
        level: "low",
        result: "Сниженный уровень развития воображения, оригинальности и гибкости мышления",
      },
    ],
  },
  {
    id: 12,
    title: 'Субтест 12. "Запрещенные слова"',
    domain: "Произвольность",
    scored: true,
    options: [
      {
        key: "А",
        text: "Соблюдает правила, отвечает быстро и правильно на 9-12 вопросов",
        score: 2,
        level: "high",
        result: 'Соответствует возрасту уровень произвольности, сформированности "внутренней позиции школьника"',
      },
      {
        key: "Б",
        text: "Затрудняется с ответами, больше молчит, с трудом находит правильные ответы на 4-8 вопросов",
        score: 1,
        level: "medium",
        result: 'Средний уровень произвольности, сформированности "внутренней позиции школьника"',
      },
      {
        key: "В",
        text: "Нарушает правила, отвечает правильно на 1-3 вопроса",
        score: 0,
        level: "low",
        result: 'Сниженный уровень произвольности, сформированности "внутренней позиции школьника"',
      },
    ],
  },
  {
    id: 13,
    title: 'Субтест 13. "Графический диктант"',
    domain: "Выполнение устной инструкции и зрительного образца",
    scored: true,
    options: [
      {
        key: "А",
        text: "Безошибочно воспроизводит диктуемые узоры; в одном из них допускаются отдельные ошибки",
        score: 2,
        level: "high",
        result:
          "Соответствует возрасту умение точно выполнять задания взрослого, предлагаемые в устной форме, способность самостоятельно выполнить задание по зрительно воспринимаемому образцу.",
      },
      {
        key: "Б",
        text: "Узоры частично соответствуют диктуемым, но содержат ошибки",
        score: 1,
        level: "medium",
        result:
          "Средний уровень умения точно выполнять задания взрослого, предлагаемые в устной форме, способность самостоятельно выполнить задание по зрительно воспринимаемому образцу.",
      },
      {
        key: "В",
        text: "Ни один узор из двух не соответствует диктуемому",
        score: 0,
        level: "low",
        result:
          "Сниженный уровень умения точно выполнять задания взрослого, предлагаемые в устной форме, способность самостоятельно выполнить задание по зрительно воспринимаемому образцу.",
      },
    ],
  },
];

const scoredSubtests = subtests.filter((subtest) => subtest.scored);
const answers = new Map();

const testList = document.querySelector("#testList");
const totalScore = document.querySelector("#totalScore");
const overallLevel = document.querySelector("#overallLevel");
const answeredCount = document.querySelector("#answeredCount");
const percentHigh = document.querySelector("#percentHigh");
const percentMedium = document.querySelector("#percentMedium");
const percentLow = document.querySelector("#percentLow");
const progressHigh = document.querySelector("#progressHigh");
const progressMedium = document.querySelector("#progressMedium");
const progressLow = document.querySelector("#progressLow");
const finalText = document.querySelector("#finalText");
const resetButton = document.querySelector("#resetButton");
const saveResultButton = document.querySelector("#saveResultButton");
const saveStatus = document.querySelector("#saveStatus");
const testModeNotice = document.querySelector("#testModeNotice");
const childNameInput = document.querySelector("#childName");
const childAgeInput = document.querySelector("#childAge");
const testDateInput = document.querySelector("#testDate");
const printMethodAge = document.querySelector("#printMethodAge");
const printDate = document.querySelector("#printDate");
const printName = document.querySelector("#printName");
const printAge = document.querySelector("#printAge");
const answerAppendix = document.querySelector("#answerAppendix");
const printPageMethodAge = document.querySelector("#printPageMethodAge");
const printPageDate = document.querySelector("#printPageDate");
const printPageName = document.querySelector("#printPageName");
const printPageAge = document.querySelector("#printPageAge");
const printPageScore = document.querySelector("#printPageScore");
const printPageLevel = document.querySelector("#printPageLevel");
const printPagePercents = document.querySelector("#printPagePercents");
const printMainConclusion = document.querySelector("#printMainConclusion");
const printAnswerAppendix = document.querySelector("#printAnswerAppendix");
const appendixPageName = document.querySelector("#appendixPageName");
const appendixPageDate = document.querySelector("#appendixPageDate");
const logoutButton = document.querySelector("#logoutButton");

function renderTests() {
  subtests.forEach((subtest) => {
    const card = document.createElement("article");
    card.className = "test-card";
    card.dataset.subtestId = subtest.id;

    const header = document.createElement("div");
    header.className = "test-card__header";

    const titleBlock = document.createElement("div");

    const meta = document.createElement("div");
    meta.className = "test-card__meta";

    const numberPill = document.createElement("span");
    numberPill.className = "pill pill--accent";
    numberPill.textContent = `#${subtest.id}`;

    const scorePill = document.createElement("span");
    scorePill.className = "pill";
    scorePill.textContent = subtest.scored ? "Оценивается" : "Без баллов";

    meta.append(numberPill, scorePill);

    const title = document.createElement("h3");
    title.textContent = subtest.title;

    const domain = document.createElement("p");
    domain.className = "test-card__domain";
    domain.textContent = subtest.domain;

    titleBlock.append(meta, title, domain);
    header.append(titleBlock);

    const options = subtest.id === 1 ? renderLadder(subtest) : renderOptions(subtest);

    const result = document.createElement("div");
    result.className = "result-box is-empty";
    result.dataset.resultFor = subtest.id;
    result.innerHTML = "<strong>Результат</strong><span>Выберите ответ, чтобы увидеть интерпретацию.</span>";

    card.append(header, options, result);
    testList.append(card);
  });
}

function renderOptions(subtest) {
  const options = document.createElement("div");
  options.className = "options";

  subtest.options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "option-button";
    button.type = "button";
    button.dataset.key = option.key;
    button.setAttribute("aria-pressed", "false");

    const key = document.createElement("span");
    key.className = "option-button__key";
    key.textContent = option.key;

    const text = document.createElement("span");
    text.textContent = option.text;

    button.append(key, text);

    if (subtest.scored) {
      const points = document.createElement("span");
      points.className = "option-button__points";
      points.textContent = formatPoints(option.score);
      button.append(points);
    }

    button.addEventListener("click", () => selectAnswer(subtest.id, option.key));
    options.append(button);
  });

  return options;
}

function renderLadder(subtest) {
  const wrapper = document.createElement("div");
  wrapper.className = "ladder-wrap";

  const instruction = document.createElement("p");
  instruction.className = "ladder-instruction";
  instruction.textContent = "Нажмите на ступеньку, которую выбрал ребенок.";

  const ladder = document.createElement("div");
  ladder.className = "ladder";
  ladder.setAttribute("aria-label", "Лесенка самооценки от 1 до 7 ступени");

  for (let step = 1; step <= 7; step += 1) {
    const button = document.createElement("button");
    button.className = `ladder-step ladder-step--${getLadderLevel(step)}`;
    button.type = "button";
    button.dataset.step = String(step);
    button.dataset.key = getLadderOptionKey(step);
    button.style.setProperty("--step", String(step));
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${step} ступень`);

    const number = document.createElement("span");
    number.className = "ladder-step__number";
    number.textContent = String(step);

    button.append(number);
    button.addEventListener("click", () => selectLadderStep(step));
    ladder.append(button);
  }

  const legend = document.createElement("div");
  legend.className = "ladder-legend";
  subtest.options.forEach((option) => {
    const item = document.createElement("span");
    item.textContent = `${option.key}) ${option.text} - ${option.result}`;
    legend.append(item);
  });

  wrapper.append(instruction, ladder, legend);
  return wrapper;
}

function selectAnswer(subtestId, optionKey) {
  if (appState.readonly) return;

  const subtest = subtests.find((item) => item.id === subtestId);
  const option = subtest.options.find((item) => item.key === optionKey);
  answers.set(subtestId, option);
  updateCard(subtestId, option);
  updateSummary();
}

function selectLadderStep(step) {
  if (appState.readonly) return;

  const subtest = subtests.find((item) => item.id === 1);
  const optionKey = getLadderOptionKey(step);
  const option = subtest.options.find((item) => item.key === optionKey);
  const selectedOption = {
    ...option,
    selectedText: `${step} ступень`,
    step,
  };

  answers.set(1, selectedOption);
  updateCard(1, selectedOption);
  updateSummary();
}

function getLadderOptionKey(step) {
  if (step >= 6) return "А";
  if (step >= 4) return "Б";
  return "В";
}

function getLadderLevel(step) {
  if (step >= 6) return "high";
  if (step >= 4) return "medium";
  return "low";
}

function updateCard(subtestId, option) {
  const card = document.querySelector(`[data-subtest-id="${subtestId}"]`);
  const buttons = card.querySelectorAll(".option-button");

  buttons.forEach((button) => {
    const isSelected = button.dataset.key === option.key;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  const ladderSteps = card.querySelectorAll(".ladder-step");

  ladderSteps.forEach((button) => {
    const isSelected = Number(button.dataset.step) === option.step;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  const result = card.querySelector(".result-box");
  result.classList.remove("is-empty");
  result.innerHTML = "";

  const title = document.createElement("strong");
  title.textContent = option.step ? `Выбрана ${option.step} ступень, ответ ${option.key}` : `Выбран ответ ${option.key}`;

  const text = document.createElement("span");
  text.textContent = option.result;

  result.append(title, text);
}

function updateSummary() {
  let score = 0;
  const levels = { high: 0, medium: 0, low: 0 };
  let scoredAnswered = 0;
  const selectedResults = [];

  scoredSubtests.forEach((subtest) => {
    const answer = answers.get(subtest.id);
    if (!answer) return;

    score += answer.score;
    levels[answer.level] += 1;
    scoredAnswered += 1;
    selectedResults.push({
      title: subtest.title,
      domain: subtest.domain,
      level: answer.level,
      result: answer.result,
      score: answer.score,
    });
  });

  const highPercent = getPercent(levels.high, scoredAnswered);
  const mediumPercent = getPercent(levels.medium, scoredAnswered);
  const lowPercent = getPercent(levels.low, scoredAnswered);

  totalScore.textContent = score;
  overallLevel.textContent = getOverallLevel(score, scoredAnswered);
  overallLevel.style.color = getOverallColor(score, scoredAnswered);
  answeredCount.textContent = `Выбрано: ${scoredAnswered} из ${scoredSubtests.length} оцениваемых`;

  percentHigh.textContent = `${highPercent}%`;
  percentMedium.textContent = `${mediumPercent}%`;
  percentLow.textContent = `${lowPercent}%`;

  progressHigh.style.width = `${highPercent}%`;
  progressMedium.style.width = `${mediumPercent}%`;
  progressLow.style.width = `${lowPercent}%`;

  updateReportMeta();

  const summary = {
    score,
    scoredAnswered,
    highPercent,
    mediumPercent,
    lowPercent,
    selectedResults,
    selfEsteem: answers.get(1),
    answerRows: getAnswerRows(),
  };
  appState.currentSummary = summary;

  renderConclusion(summary);
  renderAppendix(summary);
  renderPrintReport(summary);
  updateSaveButton();
}

function getPercent(count, total) {
  if (total === 0) return 0;
  return Math.round((count / total) * 100);
}

function getOverallLevel(score, answered) {
  if (answered < scoredSubtests.length) {
    return "Ответьте на все оцениваемые субтесты";
  }

  if (score >= 20) return "Высокий уровень готовности";
  if (score >= 12) return "Средний уровень готовности";
  return "Низкий уровень готовности";
}

function getOverallColor(score, answered) {
  if (answered < scoredSubtests.length) return "var(--muted)";
  if (score >= 20) return "var(--green)";
  if (score >= 12) return "var(--amber)";
  return "var(--red)";
}

function renderConclusion(summary) {
  finalText.innerHTML = "";

  if (summary.scoredAnswered < scoredSubtests.length) {
    finalText.append(
      createParagraph(
        `Для финального вывода выберите ответы во всех оцениваемых субтестах. Сейчас выбрано ${summary.scoredAnswered} из ${scoredSubtests.length}.`,
      ),
    );
    return;
  }

  const childLine = getChildLine();
  const level = getOverallLevel(summary.score, summary.scoredAnswered).toLowerCase();
  const highResults = summary.selectedResults.filter((item) => item.level === "high");
  const mediumResults = summary.selectedResults.filter((item) => item.level === "medium");
  const lowResults = summary.selectedResults.filter((item) => item.level === "low");

  finalText.append(
    createParagraph(
      `По результатам диагностики ${childLine}выявлен ${level}. Общая сумма составляет ${summary.score} из 24 баллов.`,
    ),
    createParagraph(
      `Соотношение выбранных уровней: высокий - ${summary.highPercent}%, средний - ${summary.mediumPercent}%, низкий - ${summary.lowPercent}%.`,
    ),
  );

  if (summary.selfEsteem) {
    finalText.append(createParagraph(`Самооценка по субтесту «Лесенка»: ${summary.selfEsteem.result}.`));
  }

  appendResultGroup(
    "Сильные стороны",
    highResults,
    "Возрастной уровень сформированности по отдельным показателям не отмечен.",
  );
  appendResultGroup(
    "Показатели среднего уровня",
    mediumResults,
    "Показатели среднего уровня не отмечены.",
  );
  appendResultGroup(
    "Зоны внимания",
    lowResults,
    "Выраженные сниженные показатели по выбранным ответам не отмечены.",
  );

  finalText.append(createParagraph(getRecommendation(summary.score, mediumResults, lowResults)));
}

function appendResultGroup(title, items, emptyText) {
  const heading = document.createElement("h3");
  heading.textContent = title;
  finalText.append(heading);

  if (items.length === 0) {
    finalText.append(createParagraph(emptyText));
    return;
  }

  const list = document.createElement("ul");
  items.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = `${item.domain}: ${item.result}.`;
    list.append(listItem);
  });
  finalText.append(list);
}

function renderAppendix(summary) {
  renderAnswerTable(answerAppendix, summary.answerRows, false);
}

function renderPrintReport(summary) {
  printPageScore.textContent = `${summary.score}/24`;
  printPageLevel.textContent = getOverallLevel(summary.score, summary.scoredAnswered);
  printPagePercents.textContent = `высокий ${summary.highPercent}%, средний ${summary.mediumPercent}%, низкий ${summary.lowPercent}%`;

  renderPrintConclusion(summary);
  renderAnswerTable(printAnswerAppendix, summary.answerRows, true);
}

function renderPrintConclusion(summary) {
  printMainConclusion.replaceChildren();

  if (summary.scoredAnswered < scoredSubtests.length) {
    printMainConclusion.append(
      createParagraph(
        `Заключение будет сформировано после выбора ответов во всех оцениваемых субтестах. Сейчас выбрано ${summary.scoredAnswered} из ${scoredSubtests.length}.`,
      ),
    );
    return;
  }

  const level = getOverallLevel(summary.score, summary.scoredAnswered).toLowerCase();
  const highResults = summary.selectedResults.filter((item) => item.level === "high");
  const mediumResults = summary.selectedResults.filter((item) => item.level === "medium");
  const lowResults = summary.selectedResults.filter((item) => item.level === "low");

  printMainConclusion.append(
    createParagraph(
      `По результатам диагностики ${getChildLine()}выявлен ${level}. Общая сумма составляет ${summary.score} из 24 баллов.`,
    ),
    createParagraph(
      `Структура результатов: высокий уровень - ${highResults.length} показателей, средний уровень - ${mediumResults.length}, низкий/сниженный уровень - ${lowResults.length}.`,
    ),
  );

  if (summary.selfEsteem) {
    printMainConclusion.append(createParagraph(`Самооценка по методике «Лесенка»: ${summary.selfEsteem.result}.`));
  }

  const strengths = getDomainList(highResults);
  const attention = getDomainList([...lowResults, ...mediumResults]);

  if (strengths) {
    printMainConclusion.append(createPrintSection("Сильные стороны", strengths));
  }

  if (attention) {
    printMainConclusion.append(createPrintSection("Направления для внимания", attention));
  }

  printMainConclusion.append(createPrintSection("Рекомендации", getRecommendation(summary.score, mediumResults, lowResults)));
}

function renderAnswerTable(container, rows, compact) {
  container.replaceChildren();

  const table = document.createElement("table");
  table.className = compact ? "appendix-table appendix-table--print" : "appendix-table";

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  ["№", "Субтест", "Выбор", "Балл", "Краткий результат"].forEach((title) => {
    const cell = document.createElement("th");
    cell.textContent = title;
    headerRow.append(cell);
  });
  thead.append(headerRow);

  const tbody = document.createElement("tbody");
  const labels = ["№", "Субтест", "Выбор", "Балл", "Краткий результат"];

  rows.forEach((row) => {
    const tr = document.createElement("tr");
    [row.number, row.title, row.selected, row.points, row.result].forEach((value, index) => {
      const cell = document.createElement("td");
      cell.dataset.label = labels[index];
      cell.textContent = value;
      tr.append(cell);
    });
    tbody.append(tr);
  });

  table.append(thead, tbody);
  container.append(table);
}

function getAnswerRows() {
  return subtests.map((subtest) => {
    const answer = answers.get(subtest.id);

    return {
      number: subtest.id,
      title: getShortTitle(subtest.title),
      selected: answer ? getSelectedAnswerText(subtest, answer) : "не выбран",
      points: getAnswerPoints(subtest, answer),
      result: answer ? getBriefResult(subtest, answer) : "ожидает выбора",
    };
  });
}

function getSelectedAnswerText(subtest, answer) {
  if (subtest.id === 1 && answer.step) return `ступень ${answer.step}, ${answer.key}`;
  return `${answer.key}) ${shortenText(answer.text, 54)}`;
}

function getAnswerPoints(subtest, answer) {
  if (!subtest.scored) return "без баллов";
  if (!answer) return "-";
  return String(answer.score);
}

function getBriefResult(subtest, answer) {
  if (subtest.id === 1) return answer.result;
  return `${subtest.domain}: ${getLevelLabel(answer.level)}`;
}

function getLevelLabel(level) {
  if (level === "high") return "соответствует возрасту";
  if (level === "medium") return "средний уровень";
  return "сниженный уровень";
}

function getShortTitle(title) {
  return title.replace(/^Субтест \d+\.\s*/, "").replaceAll('"', "");
}

function shortenText(text, maxLength) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1)}...`;
}

function getDomainList(items) {
  const domains = [...new Set(items.map((item) => item.domain))];
  return domains.join(", ");
}

function createPrintSection(title, text) {
  const section = document.createElement("section");
  section.className = "print-section";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const paragraph = createParagraph(text);
  section.append(heading, paragraph);
  return section;
}

function getRecommendation(score, mediumResults, lowResults) {
  const attentionAreas = [...lowResults, ...mediumResults].map((item) => item.domain);
  const uniqueAreas = [...new Set(attentionAreas)];

  if (score >= 20) {
    return "Заключение: общий уровень готовности высокий. Рекомендуется поддерживать познавательную активность ребенка, закреплять навыки самоконтроля, внимания и самостоятельного выполнения инструкций.";
  }

  if (score >= 12) {
    const areasText = uniqueAreas.length ? ` Особое внимание рекомендуется уделить направлениям: ${uniqueAreas.join(", ")}.` : "";
    return `Заключение: общий уровень готовности средний, показатели сформированы неравномерно.${areasText} Рекомендуется проводить развивающие занятия и повторную оценку динамики.`;
  }

  const areasText = uniqueAreas.length ? ` Наиболее выраженные трудности отмечены в направлениях: ${uniqueAreas.join(", ")}.` : "";
  return `Заключение: общий уровень готовности низкий.${areasText} Рекомендуется дополнительная индивидуальная диагностика и системная развивающая работа с участием специалиста.`;
}

function createParagraph(text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();
  const data = text && contentType.includes("application/json") ? JSON.parse(text) : null;

  if (!response.ok) {
    if (response.status === 401) {
      const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
      window.location.href = `/login?next=${next}`;
    }
    const detail = Array.isArray(data?.detail)
      ? "Проверьте заполнение полей"
      : (typeof data?.detail === "string" ? data.detail : "Не удалось выполнить действие");
    throw new Error(detail);
  }

  return data;
}

function setSaveStatus(text, type = "") {
  saveStatus.textContent = text;
  saveStatus.className = `save-status ${type}`.trim();
}

function getAgeNumber() {
  const age = Number(childAgeInput.value);
  if (!Number.isInteger(age)) return null;
  return age;
}

function hasAllowedAge() {
  const age = getAgeNumber();
  return age >= 5 && age <= 7;
}

function isCompleteResult() {
  return appState.currentSummary?.scoredAnswered === scoredSubtests.length;
}

function updateSaveButton() {
  if (!saveResultButton) return;

  if (appState.readonly) {
    saveResultButton.disabled = true;
    return;
  }

  saveResultButton.disabled = !appState.childId || !hasAllowedAge() || !isCompleteResult();
}

function updateModeNotice() {
  const messages = [];

  if (appState.readonly) {
    messages.push("Открыт сохраненный результат. Редактирование отключено.");
  } else if (!appState.childId) {
    messages.push("Чтобы сохранить результат, откройте диагностику из карточки ребенка 5-7 лет.");
  } else if (!hasAllowedAge()) {
    messages.push("Сохранение результата доступно для детей 5-7 лет.");
  }

  testModeNotice.hidden = messages.length === 0;
  testModeNotice.textContent = messages.join(" ");
  updateSaveButton();
}

function setReadonlyMode(readonly) {
  appState.readonly = readonly;
  childNameInput.disabled = readonly;
  childAgeInput.disabled = readonly;
  testDateInput.disabled = readonly;
  resetButton.disabled = readonly;
  document.querySelectorAll(".option-button, .ladder-step").forEach((button) => {
    button.disabled = readonly;
  });
  updateModeNotice();
}

function getAnswerPayload() {
  return subtests.map((subtest) => {
    const answer = answers.get(subtest.id);
    return {
      subtest_id: subtest.id,
      title: subtest.title,
      domain: subtest.domain,
      scored: subtest.scored,
      option_key: answer?.key || null,
      selected_text: answer ? getSelectedAnswerText(subtest, answer) : "не выбран",
      score: subtest.scored && answer ? answer.score : null,
      level: answer?.level || null,
      result: answer?.result || "",
      step: answer?.step || null,
      text: answer?.text || "",
    };
  });
}

async function saveResult() {
  if (appState.readonly) return;
  updateSaveButton();

  if (saveResultButton.disabled) {
    if (!appState.childId) {
      setSaveStatus("Откройте диагностику из карточки ребенка, чтобы сохранить результат.", "error");
    } else if (!hasAllowedAge()) {
      setSaveStatus("Сохранение доступно для детей 5-7 лет.", "error");
    } else {
      setSaveStatus("Выберите ответы во всех оцениваемых субтестах.", "error");
    }
    return;
  }

  const summary = appState.currentSummary;
  const payload = {
    child_id: appState.childId,
    test_date: testDateInput.value,
    total_score: summary.score,
    overall_level: getOverallLevel(summary.score, summary.scoredAnswered),
    high_percent: summary.highPercent,
    medium_percent: summary.mediumPercent,
    low_percent: summary.lowPercent,
    answers: getAnswerPayload(),
    conclusion_text: finalText.innerText.trim(),
    test_name: TEST_NAME,
    method_age: TEST_METHOD_AGE,
  };

  try {
    saveResultButton.disabled = true;
    setSaveStatus("Сохраняю результат...", "");
    const result = await requestJson("/api/test-results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    appState.resultId = result.id;
    appState.methodAge = result.method_age || TEST_METHOD_AGE;
    childNameInput.value = result.child_name;
    childAgeInput.value = String(result.child_age);
    testDateInput.value = result.test_date;
    updateSummary();
    setSaveStatus("Результат сохранен. Теперь он открыт только для просмотра.", "success");
    setReadonlyMode(true);
  } catch (error) {
    setSaveStatus(error.message, "error");
    updateSaveButton();
  }
}

async function loadSavedResult(resultId) {
  const result = await requestJson(`/api/test-results/${resultId}`);
  appState.childId = result.child_id;
  appState.resultId = result.id;
  appState.methodAge = result.method_age || TEST_METHOD_AGE;
  childNameInput.value = result.child_name;
  childAgeInput.value = String(result.child_age);
  testDateInput.value = result.test_date;

  answers.clear();
  result.answers.forEach((savedAnswer) => {
    const subtest = subtests.find((item) => item.id === savedAnswer.subtest_id);
    const option = subtest?.options.find((item) => item.key === savedAnswer.option_key);
    if (!subtest || !option) return;

    answers.set(subtest.id, {
      ...option,
      step: savedAnswer.step,
      selectedText: savedAnswer.selected_text,
    });
  });

  answers.forEach((answer, subtestId) => updateCard(subtestId, answer));
  updateSummary();
  setReadonlyMode(true);
  setSaveStatus("Открыт сохраненный результат тестирования.", "success");
}

function updateReportMeta() {
  const date = formatDate(testDateInput.value);
  const name = getChildName();
  const age = getAgeText();

  printMethodAge.textContent = appState.methodAge;
  printDate.textContent = date;
  printName.textContent = name;
  printAge.textContent = age;
  printPageMethodAge.textContent = appState.methodAge;
  printPageDate.textContent = date;
  printPageName.textContent = name;
  printPageAge.textContent = age;
  appendixPageName.textContent = name;
  appendixPageDate.textContent = date;
}

function getChildLine() {
  const name = childNameInput.value.trim();
  const age = getAgeText();

  if (name && age !== "не указан") return `у ребенка ${name}, ${age}, `;
  if (name) return `у ребенка ${name} `;
  if (age !== "не указан") return `у ребенка ${age} `;
  return "у ребенка ";
}

function getChildName() {
  return childNameInput.value.trim() || "не указано";
}

function getAgeText() {
  const value = childAgeInput.value.trim();
  if (!value) return "не указан";

  const age = Number(value);
  if (!Number.isInteger(age) || age < 0) return "не указан";
  return `${age} ${getYearWord(age)}`;
}

function getYearWord(age) {
  const lastTwo = age % 100;
  const last = age % 10;

  if (lastTwo >= 11 && lastTwo <= 14) return "лет";
  if (last === 1) return "год";
  if (last >= 2 && last <= 4) return "года";
  return "лет";
}

function formatDate(value) {
  if (!value) return "не указана";

  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return "не указана";
  return `${day}.${month}.${year}`;
}

function getTodayValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function applyPrefillFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const childId = Number(params.get("child_id"));
  const resultId = Number(params.get("result_id"));
  const name = params.get("name");
  const age = params.get("age");
  const date = params.get("date");

  if (Number.isInteger(childId) && childId > 0) {
    appState.childId = childId;
  }

  if (Number.isInteger(resultId) && resultId > 0) {
    appState.resultId = resultId;
  }

  if (name) childNameInput.value = name;

  const ageNumber = Number(age);
  if (age && Number.isInteger(ageNumber) && ageNumber >= 0 && ageNumber <= 18) {
    childAgeInput.value = String(ageNumber);
  }

  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    testDateInput.value = date;
  }

  updateModeNotice();
}

function formatPoints(score) {
  if (score === 0) return "0 баллов";
  if (score === 1) return "1 балл";
  return `${score} балла`;
}

function resetAnswers() {
  if (appState.readonly) return;

  answers.clear();

  document.querySelectorAll(".option-button").forEach((button) => {
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  });

  document.querySelectorAll(".ladder-step").forEach((button) => {
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  });

  document.querySelectorAll(".result-box").forEach((result) => {
    result.classList.add("is-empty");
    result.innerHTML = "<strong>Результат</strong><span>Выберите ответ, чтобы увидеть интерпретацию.</span>";
  });

  updateSummary();
}

async function init() {
  renderTests();
  testDateInput.value = getTodayValue();
  applyPrefillFromQuery();

  resetButton.addEventListener("click", resetAnswers);
  saveResultButton.addEventListener("click", saveResult);
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      await fetch("/api/logout", { method: "POST" });
      window.location.href = "/login";
    });
  }
  childNameInput.addEventListener("input", () => {
    updateSummary();
    updateModeNotice();
  });
  childAgeInput.addEventListener("input", () => {
    updateSummary();
    updateModeNotice();
  });
  testDateInput.addEventListener("change", updateSummary);

  if (appState.resultId) {
    await loadSavedResult(appState.resultId);
    return;
  }

  updateSummary();
  updateModeNotice();
}

init().catch((error) => {
  setSaveStatus(error.message, "error");
});
