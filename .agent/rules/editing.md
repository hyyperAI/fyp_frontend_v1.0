---
trigger: always_on
---


description: Use when make changes in code 
I already built the frontend; the full front end is completed, so it was just a prototype, and all the functionalities are there, but I see I have some issues that I want my agent to resolve. The goal is to write the rules for my agent so that it understands before acting:

* Preserve project structure
* Preserve the functionality
* Analyze what is there and how to use it for its own purposes
* Minimize file creation and file addition
 Also, because the details I will be giving and the errors I will be giving are very less, very minute errors, I want my agent to explore the code more often, understand the key point that is the issue, rewrite or reuse existing code and patterns, maintaining consistency. Don't read it until my agent is fully sure that the change won't affect any other feature and it clearly solves the ground problem. The examples of problems are:

* UI is not integrated successfully
* Data is static and is not showing in the front end
* Some misconceptions somewhere where the API result is not fully going to the backend
* Some data is transferring from the front end to the API
* The API response is not live very perfectly