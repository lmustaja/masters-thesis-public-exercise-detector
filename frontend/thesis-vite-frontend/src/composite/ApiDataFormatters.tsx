import React, { useContext } from "react";
import JsonFetchArea from "./JsonFetchArea";
import { JsonContext } from "../data/JsonContext";

export type HrAndMetsRaw = {
  hrs: Array<number>;
  mets: Array<number>;
};

export type ContinuousHeartrateJson = object;
export type V4ActivityJson = object;

export type HrsAndMetsRaw = {
  hrs: Array<number>;
  mets: Array<number>;
};

export type ApiDataFormattersProps = {
  label?: string;
};

export const ID_COMBINED_INPUT = "combined_hrsandmets";
export const ID_COMBINED_BATCHED = "combined_batched_for_predict";

export default function ApiDataFormatters({
  label = "API data formatters",
}: ApiDataFormattersProps) {
  // Define result holders
  const [resultHr, setResultHr] = React.useState<Array<number>>([]);
  const [resultMets, setResultMets] = React.useState<Array<number>>([]);

  const { setValue: setJsonValue } = useContext(JsonContext);

  const onEitherFormattedResultReady = React.useCallback(
    (hrs: Array<number>, mets: Array<number>) => {
      // if either result just updated, combine to new data
      const newHrsAndMets = {
        hrs: hrs ?? [],
        mets: mets ?? [],
      };
      // lets also set the next field value automatically, when we have both hrs and mets
      if (newHrsAndMets.hrs.length > 0 && newHrsAndMets.mets.length > 0) {
        setJsonValue(ID_COMBINED_INPUT, JSON.stringify(newHrsAndMets));
      }
    },
    [setJsonValue],
  );

  const onHrFormatSuccessResponse = React.useCallback(
    async (resp: Response) => {
      const body: Array<number> = await resp.json();
      if (body) {
        console.log(
          "hr-format result body.len: " + JSON.stringify(body).length,
        );
        const new_hr_results = Array.from(body);
        setResultHr(new_hr_results);
        onEitherFormattedResultReady(new_hr_results, resultMets);
      }
    },
    [resultMets, setResultHr, onEitherFormattedResultReady],
  );
  const onMetsFormatSuccessResponse = React.useCallback(
    async (resp: Response) => {
      const body: Array<number> = await resp.json();
      if (body) {
        console.log(
          "mets-format result body.len: " + JSON.stringify(body).length,
        );
        const new_mets_results = Array.from(body);
        setResultMets(new_mets_results);
        onEitherFormattedResultReady(resultHr, new_mets_results);
      }
    },
    [resultHr, setResultMets, onEitherFormattedResultReady],
  );

  const onCombineFormatSuccessResponse = React.useCallback(
    async (resp: Response) => {
      const body = await resp.json();
      if (body) {
        console.log("combined-format body.len: " + JSON.stringify(body).length);
        setJsonValue(ID_COMBINED_BATCHED, JSON.stringify(body));
      }
    },
    [setJsonValue],
  );

  return (
    <div className="json-formatters-column col full-width">
      <label>{label}</label>
      <div className="json-formatters-first row full-width">
        <div className="json-input-container conthr-json">
          <JsonFetchArea
            jsonId="v3_cont_hr_json"
            fetchUrl="/api/format/continuous_heartrate"
            label="v3 continuous-heartrate"
            onSuccessResponse={(resp: Response) =>
              onHrFormatSuccessResponse(resp)
            }
          />
          <div>
            <label>
              {resultHr
                ? "result: " + JSON.stringify(resultHr).substring(0, 20) + "..."
                : ""}
            </label>
          </div>
        </div>
        <div className="json-input-container v4act-json">
          <JsonFetchArea
            jsonId="v4_act_json"
            fetchUrl="/api/format/v4_activities"
            label="v4 activities"
            onSuccessResponse={(resp: Response) =>
              onMetsFormatSuccessResponse(resp)
            }
          />
          <div>
            <label>
              {resultHr
                ? "result: " +
                  JSON.stringify(resultMets).substring(0, 20) +
                  "..."
                : ""}
            </label>
          </div>
        </div>
      </div>
      <div className="json-formatters-second row">
        <div className="json-input-container combined-raw">
          <JsonFetchArea
            jsonId={ID_COMBINED_INPUT}
            fetchUrl="/api/format/combine_to_batch"
            label="Combined hrs and mets to batch"
            onSuccessResponse={(resp: Response) =>
              onCombineFormatSuccessResponse(resp)
            }
          />
        </div>
      </div>
    </div>
  );
}
