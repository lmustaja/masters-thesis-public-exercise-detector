

## TODO (jupyter-notebooks / data-analysis):
- [X] Automatic scoring (in SAM-evaluation)
- [ ] Automatic training (give available training data - picks x amount, evaluate against all -> use auto-scoring -> to file?)
- [ ] Find good non-exercise days for extra training data, but also for evals
- [ ] 1.2x Model - USE GOOD NON-EXERCISE DAYS! (find the days)
- [ ] 1.3 Model -> some extra inputs to make start/end detection better?
   - Alternative1: previous output as input - serves as "exercise ongoing or not" detector
   - Alternative2: Time_of_day as 1.0-0.0 value and End_of_day as 0.0-1.0 value 