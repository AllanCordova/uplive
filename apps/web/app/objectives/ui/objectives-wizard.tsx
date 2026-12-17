import { App, Typography } from "antd";
import { toggleChoice, selectedChoices } from "../domain/objective-choices";
import { backFrom, choose, continueFrom, presentAnswers, skipFrom } from "../domain/objective-flow";
import { currentQuestion, type QuizQuestion } from "../domain/objective-questions";
import { defaultWorkout, emptyBody, type ObjectiveAnswers } from "../domain/objective";
import { ChoiceStep } from "./choice-step";
import { DurationClock } from "./duration-clock";
import { NumberStep } from "./number-step";
import { ReviewStep } from "./review-step";
import { WaterGlass } from "./water-glass";
import { WizardFooter } from "./wizard-footer";

type ObjectivesWizardProps = {
  answers: ObjectiveAnswers;
  busy: boolean;
  onChange: (answers: ObjectiveAnswers) => void;
  onPersist: (answers: ObjectiveAnswers) => Promise<void>;
  onDismiss: (answers: ObjectiveAnswers) => Promise<void>;
  onApply: (answers: ObjectiveAnswers) => Promise<void>;
};

export function ObjectivesWizard({ answers: draft, busy, onChange, onPersist, onDismiss, onApply }: ObjectivesWizardProps) {
  const { message } = App.useApp();
  const answers = presentAnswers(draft);
  const question = currentQuestion(answers);

  async function next() {
    const problem = problemFor(answers, question);
    if (problem) {
      message.warning(problem);
      return;
    }
    if (question.kind === "review") {
      await onApply(answers);
      return;
    }
    await onPersist(continueFrom(answers));
  }

  return (
    <div className="flex min-h-[18rem] flex-col">
      <div className="flex flex-1 flex-col justify-start gap-4">
        {question.kind === "welcome" ? (
          <Typography.Paragraph className="!mb-0 !text-center !text-base">
            One short question at a time. upLive sets up habits, workouts, and nutrition. You can change every detail later.
          </Typography.Paragraph>
        ) : null}
        {question.prompt ? (
          <Typography.Paragraph type="secondary" className="!mb-0 !text-center !text-base">{question.prompt}</Typography.Paragraph>
        ) : null}
        {question.kind === "choice" && question.options ? (
          <ChoiceStep
            options={question.options}
            disabled={busy}
            selected={question.multiple ? selectedChoices(answers) : undefined}
            onPick={(value) => {
              if (question.multiple) onChange(toggleChoice(answers, value));
              else void onPersist(choose(answers, value));
            }}
          />
        ) : null}
        {question.kind === "number" && question.number ? (
          <NumberStep
            details={question.number}
            value={answers.body?.[question.number.field] ?? null}
            onChange={(value) => onChange({
              ...answers,
              body: { ...(answers.body ?? emptyBody()), [question.number!.field]: value },
            })}
          />
        ) : null}
        {question.kind === "duration" ? (
          <DurationClock
            minutes={durationMinutes(answers)}
            maxMinutes={question.maxMinutes ?? 8 * 60}
            disabled={busy}
            onChange={(minutes) => onChange(setDuration(answers, minutes))}
          />
        ) : null}
        {question.kind === "water" ? (
          <WaterGlass
            liters={waterLiters(answers)}
            disabled={busy}
            onChange={(liters) => onChange(setWater(answers, liters))}
          />
        ) : null}
        {question.kind === "review" ? <ReviewStep answers={answers} /> : null}
      </div>
      <WizardFooter
        busy={busy}
        hideNext={question.kind === "choice" && !question.multiple}
        nextLabel={question.kind === "welcome" ? "Let's start" : question.kind === "review" ? "Finish" : "Continue"}
        onNext={() => void next()}
        onBack={question.kind === "welcome" ? undefined : () => void onPersist(backFrom(answers))}
        onSkip={question.chapter === "none" ? undefined : () => void onPersist(skipFrom(answers))}
        onDismiss={() => void onDismiss(answers)}
      />
    </div>
  );
}

function waterLiters(answers: ObjectiveAnswers) {
  const habit = answers.habits.find((item) => item.offer_id === "water");
  if (typeof habit?.liters === "number") return habit.liters;
  if (typeof habit?.target_per_day === "number") return habit.target_per_day / 4;
  return 2;
}

function setWater(answers: ObjectiveAnswers, liters: number): ObjectiveAnswers {
  return {
    ...answers,
    habits: answers.habits.map((habit) => (
      habit.offer_id === "water" ? { ...habit, liters, target_per_day: Math.round(liters / 0.25) } : habit
    )),
  };
}

function durationMinutes(answers: ObjectiveAnswers) {
  if (answers.step === "workout:minutes") return answers.workouts?.session_minutes ?? 45;
  const offerId = answers.step.split(":")[1];
  return answers.habits.find((habit) => habit.offer_id === offerId)?.minutes ?? 25;
}

function setDuration(answers: ObjectiveAnswers, minutes: number): ObjectiveAnswers {
  if (answers.step === "workout:minutes") {
    return { ...answers, workouts: { ...(answers.workouts ?? defaultWorkout()), session_minutes: minutes } };
  }
  const offerId = answers.step.split(":")[1];
  return {
    ...answers,
    habits: answers.habits.map((habit) => (habit.offer_id === offerId ? { ...habit, minutes } : habit)),
  };
}

function problemFor(answers: ObjectiveAnswers, question: QuizQuestion) {
  if (question.id === "workout:goal" && (answers.workouts?.goals.length ?? 0) === 0) return "Pick at least one";
  if (question.kind === "duration") {
    const minutes = durationMinutes(answers);
    const min = question.id === "workout:minutes" ? 15 : 5;
    if (minutes < min) return `Pick at least ${min} minutes`;
  }
  if (question.kind === "number" && question.number) return numberProblem(answers, question.number);
  return null;
}

function numberProblem(answers: ObjectiveAnswers, details: NonNullable<QuizQuestion["number"]>) {
  const value = answers.body?.[details.field];
  if (value == null || value < details.min || value > details.max) return `Enter a number from ${details.min} to ${details.max}`;
  return null;
}
