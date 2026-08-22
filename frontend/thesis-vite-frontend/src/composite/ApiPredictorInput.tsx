import React, { useContext } from "react";
import JsonFetchArea from "./JsonFetchArea";
import { JsonContext } from "../data/JsonContext";
import { ID_COMBINED_BATCHED } from "./ApiDataFormatters";

export type ApiPredictorInputProps = {
  label?: string;
};

export const ID_PREDICTOR_OUTPUT = "predictor_out";

export default function ApiPredictorInput({
  label = "Predictor-API -  /batch ",
}: ApiPredictorInputProps) {
  const { setValue: setJsonValue } = useContext(JsonContext);
  const onPredictorSuccessRespones = React.useCallback(
    async (resp: Response) => {
      const body = await resp.json();
      if (body) {
        console.log("combined-format body: " + body);
        setJsonValue(ID_PREDICTOR_OUTPUT, JSON.stringify(body));
      }
    },
    [setJsonValue],
  );

  return (
    <div className="predictor-api-caller-wrapper col full-width">
      <div className="predictor-api-input-wrapper">
        <div className="json-input-container combined-raw">
          <JsonFetchArea
            jsonId={ID_COMBINED_BATCHED}
            fetchUrl="/api/predict/batch"
            label={label}
            onSuccessResponse={(resp: Response) =>
              onPredictorSuccessRespones(resp)
            }
          />
        </div>
      </div>
    </div>
  );
}
