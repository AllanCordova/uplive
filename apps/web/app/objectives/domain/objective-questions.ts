import { HABIT_OFFERS } from "./habit-offers";
import type { ObjectiveAnswers } from "./objective";

export type QuestionChapter = "habits" | "workouts" | "nutrition" | "none";

export type QuizOption = { value: string; label: string };

export type QuizQuestion = {
  id: string;
  title: string;
  chapter: QuestionChapter;
  kind: "welcome" | "review" | "choice" | "number" | "water" | "duration";
  multiple?: boolean;
  maxMinutes?: number;
  prompt?: string;
  options?: QuizOption[];
  number?: { field: "age_years" | "height_cm" | "weight_kg"; min: number; max: number; addon: string };
};

const DAYS: QuizOption[] = [
  { value: "every", label: "Every day" },
  { value: "weekdays", label: "Weekdays" },
  { value: "three", label: "Mon, Wed, Fri" },
];

const WELCOME: QuizQuestion = {
  id: "welcome",
  title: "What do you want to get better at?",
  chapter: "none",
  kind: "welcome",
};

const REVIEW: QuizQuestion = {
  id: "review",
  title: "Here's what we'll set up",
  chapter: "none",
  kind: "review",
};

const WORKOUTS: QuizQuestion[] = [
  choice("workout:goal", "What do you want from training?", "workouts", [
    ["muscle", "Build muscle"],
    ["strength", "Get stronger"],
    ["fat_loss", "Get lean"],
    ["fitness", "Keep moving"],
  ], true),
  choice("workout:experience", "How experienced are you?", "workouts", [
    ["beginner", "New to lifting"],
    ["intermediate", "Some experience"],
    ["advanced", "Training for years"],
  ]),
  choice("workout:place", "Where will you train?", "workouts", [
    ["gym", "Gym"],
    ["home", "Home"],
  ]),
  choice("workout:days", "How many days a week?", "workouts", [
    ["2", "2 days"],
    ["3", "3 days"],
    ["4", "4 days"],
    ["5", "5 days"],
  ]),
  {
    id: "workout:minutes",
    title: "How long is a session?",
    chapter: "workouts",
    kind: "duration",
    maxMinutes: 180,
  },
  choice("workout:focus", "Any muscle focus?", "workouts", [
    ["balanced", "Balanced"],
    ["chest", "Chest"],
    ["back", "Back"],
    ["legs", "Legs"],
  ]),
  choice("workout:avoid", "Anything to avoid?", "workouts", [
    ["none", "Nothing"],
    ["knees", "Knees"],
    ["lower_back", "Lower back"],
    ["shoulders", "Shoulders"],
    ["wrists", "Wrists"],
  ], true),
];

const BODY: QuizQuestion[] = [
  {
    ...choice("body:sex", "Female or male?", "workouts", [
      ["female", "Female"],
      ["male", "Male"],
    ]),
    prompt: "We use this for your calorie target too.",
  },
  number("body:age", "How old are you?", { field: "age_years", min: 13, max: 100, addon: "years" }),
  number("body:height", "How tall are you?", { field: "height_cm", min: 120, max: 230, addon: "cm" }),
  number("body:weight", "What do you weigh?", { field: "weight_kg", min: 21, max: 400, addon: "kg" }),
];

const NUTRITION: QuizQuestion[] = [
  choice("nutrition:direction", "What should food do for you?", "nutrition", [
    ["lose", "Lose fat"],
    ["maintain", "Stay the same"],
    ["gain", "Gain a little"],
  ]),
  choice("nutrition:pattern", "How do you eat?", "nutrition", [
    ["omnivore", "No restriction"],
    ["vegetarian", "Vegetarian"],
    ["vegan", "Vegan"],
  ]),
  choice("nutrition:avoid", "Leave anything out?", "nutrition", [
    ["none", "Nothing"],
    ["lactose", "Lactose"],
    ["gluten", "Gluten"],
    ["red_meat", "Red meat"],
  ], true),
  choice("nutrition:activity", "How active are you?", "nutrition", [
    ["sedentary", "Mostly sitting"],
    ["light", "Light movement"],
    ["moderate", "Moderately active"],
    ["active", "Very active"],
    ["very_active", "Athlete"],
  ]),
  choice("nutrition:meals", "How many meals?", "nutrition", [
    ["3", "3 meals"],
    ["4", "3 meals and a snack"],
  ]),
];

export function questionsFor(answers: ObjectiveAnswers): QuizQuestion[] {
  const questions = [WELCOME];
  if (!answers.habits_skipped) questions.push(...habitQuestions(answers));
  if (!answers.workouts_skipped) questions.push(...WORKOUTS, ...BODY);
  if (!answers.nutrition_skipped) {
    if (answers.workouts_skipped) questions.push(...BODY.map((question) => ({ ...question, chapter: "nutrition" as const })));
    questions.push(...NUTRITION);
  }
  questions.push(REVIEW);
  return questions;
}

export function currentQuestion(answers: ObjectiveAnswers) {
  const questions = questionsFor(answers);
  return questions.find((question) => question.id === answers.step) ?? questions[0];
}

function habitQuestions(answers: ObjectiveAnswers): QuizQuestion[] {
  return HABIT_OFFERS.flatMap((offer) => {
    const selected = answers.habits.some((habit) => habit.offer_id === offer.id);
    const questions: QuizQuestion[] = [
      choice(`habit:${offer.id}`, `${offer.prompt}?`, "habits", [
        ["yes", "Yes"],
        ["no", "No"],
      ]),
    ];
    if (!selected) return questions;
    questions.push(choice(`habit_when:${offer.id}`, "Which days?", "habits", DAYS.map((day) => [day.value, day.label])));
    if (offer.id === "water") {
      questions.push({ id: "habit_amount:water", title: "How much water a day?", chapter: "habits", kind: "water" });
    }
    if (offer.kind === "minutes") {
      questions.push({
        id: `habit_amount:${offer.id}`,
        title: "How long each day?",
        chapter: "habits",
        kind: "duration",
        maxMinutes: 8 * 60,
      });
    }
    return questions;
  });
}

function choice(id: string, title: string, chapter: QuestionChapter, pairs: string[][], multiple = false): QuizQuestion {
  return {
    id,
    title,
    chapter,
    kind: "choice",
    multiple,
    prompt: multiple ? "Pick any that apply." : undefined,
    options: pairs.map(([value, label]) => ({ value, label })),
  };
}

function number(id: string, title: string, details: QuizQuestion["number"]): QuizQuestion {
  return { id, title, chapter: "workouts", kind: "number", number: details };
}
