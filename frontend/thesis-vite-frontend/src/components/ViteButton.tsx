import type { ReactElement } from "react"

export const ViteButton = ({count, setCount}): ReactElement => {

  return <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
}