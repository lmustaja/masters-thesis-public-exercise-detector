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

export type FoundExercise = {
  start_time: string;
  end_time: string;
};

// export const summarize_exercises_from_filtered = (filtered_indexes) => {

// }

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
  const times_over_limit = indexes_over_limit.map((i) =>
    dayMinuteToHHmmString(i, +15),
  );
  const times_over_limit2 = filtered_indexes.map((i) =>
    dayMinuteToHHmmString(i, +15),
  );
  const result = "WIP";

  return (
    <div className="predictor-api-caller-wrapper col full-width">
      {datasets && detectLimit ? (
        <div>
          datas: {JSON.stringify(datas)}
          inds over limit: {JSON.stringify(indexes_over_limit)}
          times over limit: {JSON.stringify(times_over_limit)}
          times over limit2: {JSON.stringify(times_over_limit2)}
          datasets: {JSON.stringify(result)}
        </div>
      ) : (
        <></>
      )}
    </div>
  );
}
