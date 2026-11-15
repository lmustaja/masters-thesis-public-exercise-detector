import { dayMinuteToHHmmString } from "../helpers/dayMinuteToHHmmString";
import type { DataSets } from "./ChartFromJson";

export type ExerciseDetectorSummaryInputProps = {
  datasets?: DataSets;
  detectLimit?: number;
};

export const only_consecutive_indexes = (
  i_val,
  i,
  full_arr,
  min_consecutive = 4,
) => {
  // index must have 4 or more neighbours to be considered detectable sequence - otherwise dropped
  let left_neighbours: number = 0;
  let right_neighbours: number = 0;
  let left_cut_off = false;
  let right_cut_off = false;
  for (let n = 0; n < min_consecutive; n++) {
    // max 4 times
    if (
      !left_cut_off &&
      full_arr[i - left_neighbours - 1] == i_val - left_neighbours - 1
    ) {
      left_neighbours += 1;
    } else {
      left_cut_off = true;
    }
    // right side check
    if (
      !right_cut_off &&
      full_arr[i + right_neighbours + 1] == i_val + right_neighbours + 1
    ) {
      right_neighbours += 1;
    } else {
      right_cut_off = true;
    }
  }
  const total_neighbours = left_neighbours + right_neighbours;
  if (total_neighbours >= 4) {
    // console.log(
    //   `index ${i_val} has total ngbrs: ${total_neighbours}, [left,right]=${[left_neighbours, right_neighbours]}`,
    // );
    return true;
  }
  // otherwise dropped
  return false;
};

const avg = (arr: number[]): number => {
  if (arr?.length < 1) return 0.0;
  let total: number = 0.0;
  for (let i = 0; i < arr.length; i++) {
    total += arr[i];
  }
  return total / arr.length;
};

export type FoundExercise = {
  start_time: string;
  end_time: string;
  values: number[];
  avg?: number;
};

const summarize_exercises_from_filtered = (filtered_indexes, datas) => {
  const found_exers: FoundExercise[] = [];
  // First detect all consecutive samples, counted as 1 exercise
  let prev_index = -2; // to ensure first init in else-branch.
  for (const f_index of filtered_indexes) {
    const index_time = dayMinuteToHHmmString(f_index, +15);
    const index_val = datas[f_index];
    console.log("f_index = " + f_index + " - time: " + index_time);
    // if prev_index is -1 less -> is same exercise
    if (prev_index == f_index - 1) {
      // is connecting to prev
      // just add current val to that exer values
      // adding to last found exercise since continuing sequence:
      found_exers[found_exers.length - 1].values.push(index_val);
      // Update also end-time, so once there is jump, last end-time is left standing.
      found_exers[found_exers.length - 1].end_time = index_time;
      // NOTE: if first one, created in else and first value picked there.
    } else {
      // new exercise object needed
      // Creating initial or next found exercise
      const new_found_exercise: FoundExercise = {
        start_time: index_time,
        end_time: "", // added last
        values: [index_val], // adding first value
      };
      found_exers.push(new_found_exercise);
    }
    // saving current as prev for next
    prev_index = f_index;
  }
  // for each exercise, calculate avg vals during that exercise:
  for (const exer of found_exers) {
    exer.avg = avg(exer.values);
    console.log("AVG of values for found exercise: " + exer.avg);
  }

  console.log("FOUND EXERCISES: " + JSON.stringify(found_exers));

  return found_exers;
};

export default function ExerciseDetectorSummary({
  datasets,
  detectLimit,
}: ExerciseDetectorSummaryInputProps) {
  const datas = datasets?.datasets?.[0]?.data; // first is prediction values
  // picking indexes of values which are over the detection limit
  const indexes_over_limit = datas
    .map((val, i) => (Number(val) > detectLimit ? i : -1))
    .filter((val) => val >= 0); // using -1 to filter out under limit vals
  // filtering out spans which are not longer than 4 consecutive minutes
  const filtered_indexes = indexes_over_limit.filter((i_val, i) =>
    only_consecutive_indexes(i_val, i, indexes_over_limit, 4),
  );

  // transforming the indexes to corresponding hh:mm representation
  // const times_over_limit = indexes_over_limit.map((i) =>
  //   dayMinuteToHHmmString(i, +15),
  // );
  // const times_over_limit2 = filtered_indexes.map((i) =>
  //   dayMinuteToHHmmString(i, +15),
  // );
  // Instead, detecting from filtered indexes to clean FoundExercise objects.
  const found_exercises = summarize_exercises_from_filtered(
    filtered_indexes,
    datas,
  );

  return (
    <div className="predictor-api-caller-wrapper col full-width">
      {datasets && detectLimit ? (
        <div>
          datas: {JSON.stringify(datas)}
          inds over limit: {JSON.stringify(indexes_over_limit)}
          filtered_indexes: {JSON.stringify(filtered_indexes)}
          found_exercises: {JSON.stringify(found_exercises)}
        </div>
      ) : (
        <></>
      )}
    </div>
  );
}
