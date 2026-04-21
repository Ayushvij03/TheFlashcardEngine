/**
 * SM-2 Algorithm Implementation
 * 
 * Takes current grade (0-5) and previous state, returns next state.
 * 
 * Grades:
 * 5: perfect response
 * 4: correct response after a hesitation
 * 3: correct response recalled with serious difficulty
 * 2: incorrect response; where the correct one seemed easy to recall
 * 1: incorrect response; the correct one remembered
 * 0: complete blackout
 */

export interface SM2State {
    interval: number;    // Days until next review
    repetitions: number; // Number of successful consecutive reviews
    efactor: number;     // Easiness factor
}

export function gradeCard(currentState: SM2State, grade: number): SM2State & { dueDate: Date } {
    let { interval, repetitions, efactor } = currentState;

    if (grade >= 3) {
        // Correct response
        if (repetitions === 0) {
            interval = 1;
        } else if (repetitions === 1) {
            interval = 6;
        } else {
            interval = Math.round(interval * efactor);
        }
        repetitions += 1;
    } else {
        // Incorrect response
        repetitions = 0;
        interval = 1;
    }

    // Update E-factor
    efactor = efactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));

    if (efactor < 1.3) {
        efactor = 1.3;
    }

    // Calculate new due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + interval);

    return {
        interval,
        repetitions,
        efactor,
        dueDate
    };
}
