## A familiar situation
HOST: Imagine a company wants an AI to handle expense reports. An employee sends in receipts. Someone has to read them, check them against the company rules, ask a manager for approval, and then file the report. Why not just give all of that to one AI agent and let it figure things out?
EXPERT: You can, and for many tasks that is the right start. But look at what you would be asking. The order of these steps is known in advance. It is the same every time. If you leave the order to the model, you ask a system that works with probabilities to rediscover your company process on every single run. Nothing in that setup guarantees the order, and the manager step could be skipped.
HOST: And that is a problem when real money is involved.
EXPERT: Yes. And there is a second problem. The manager may not answer for two days. Or the program crashes at step three of four. If everything lives in one long conversation inside one running program, there is nothing sensible to continue from. You start over, and you pay for all the model calls again.
HOST: So what is today's topic?
EXPERT: How Microsoft Agent Framework deals with exactly this. It is the framework Microsoft released in version one in April 2026, and it is often described as the merger of two earlier Microsoft projects, Semantic Kernel and AutoGen. We look at one part of it, the workflows. After this episode you should be able to explain the difference between an agent that decides and a workflow that is wired in advance, describe how a workflow saves its progress, and judge when to use which.

## What it is, in plain words
HOST: Let me guess. A workflow is just a fixed script.
EXPERT: Almost, with one important twist. Let me give you a picture first. Imagine two ways to get across a city. In the first, you take a taxi and tell the driver where you want to go. The driver chooses every turn, reacts to traffic, and may surprise you. In the second, you take a train. The tracks are laid in advance. The train cannot take a wrong turn, but it also cannot adapt if the tracks do not go where you need.
HOST: So the taxi is an agent, and the train is a workflow.
EXPERT: Right. The taxi is what people call an agent loop. The model looks at the situation and picks the next step, again and again. The train is a workflow graph. A graph here just means a map with stops and connections. You draw the map in advance, in normal code. The model can still be used, but only inside a stop, for example to write a text. It does not choose where the train goes next.
HOST: Is it one or the other?
EXPERT: No, and that is the nice part. Microsoft describes it as a dial. At one end is a single agent with a few tools. At the other end is a workflow made only of ordinary code. In between are ready-made shapes where several agents work together. You decide, process by process, how much of the route the model may choose.
HOST: Is there official advice on where to start?
EXPERT: Yes. Microsoft says to try the simpler patterns first. And if you can write a plain function that does the job, do that instead of using an agent. Keep that in mind, because we will come back to it at the end.

## How it works, in four pieces
HOST: Let's open the hood. What is a workflow made of?
EXPERT: Four pieces. Piece one is the map itself. It has stops and connections. A stop is a small unit that receives a message, does something, and passes a message on or produces the final result. It can be ordinary code, or it can be an AI agent. The connections tell the system where messages go. A connection can always lead to the same stop, or only when a condition is true, or it can split a message to several stops at once, or gather results from several stops into one.
HOST: So gathering means waiting?
EXPERT: Yes. A stop that gathers results runs only when all the incoming results have arrived.
HOST: Piece two?
EXPERT: How the system moves through the map. And here is the surprising part. The first stop does not simply call the second stop like a function. Instead the system works in rounds. The official name is a superstep, but think of rounds in a board game. In each round, the system looks at all the messages that are waiting, delivers them to their stops, and runs all of those stops at the same time. Then it waits until every one of them is done. Whatever they send out is held for the next round. When no messages are left, the whole run is finished.
HOST: Why wait for everyone? Why not let each stop go as soon as it can?
EXPERT: Because waiting creates clean moments. Between two rounds, nothing is half done. Every message is either delivered or waiting, and every change is either applied or not yet applied. And a clean moment is exactly the right moment to save. That is the reason for the whole design.
HOST: Is there a price?
EXPERT: Yes. If one path is a long chain of stops and another path is a single slow stop, the chain has to wait at the end of each round for the slow one. And stops running in the same round have no guaranteed order. So if you need truly independent paths, Microsoft advises packing the sequential steps into one stop.
HOST: Let me recap. A map with stops and connections, and the system runs it in rounds, waiting for everyone at the end of each round. Piece three?
EXPERT: The save point. At the end of every round, the system can write a checkpoint. Think of a save game. A checkpoint records what each stop remembers, which messages are waiting for the next round, and which questions to humans are still open. It also records a fingerprint of the map, meaning which stops and connections exist.
HOST: And if the program crashes?
EXPERT: You start the program again, rebuild the map from your code, and tell the system which save to load. First it compares the fingerprint. If the map has changed, it refuses. If it matches, it restores everything and carries on with the next round. One detail for developers: stops you wrote yourself need to say what they want saved. The built-in agent stops already save their conversation.
HOST: So the save point is only possible because of the rounds.
EXPERT: Exactly. Rounds give clean moments, clean moments allow saves.
HOST: Piece four.
EXPERT: Asking a human. A stop can send out a question and declare what kind of answer it expects. The rest of the map keeps going where it can. When nothing else is left to do, the run simply goes idle with the question still open. And because open questions are part of the save, the program can shut down completely. Hours or days later you load the save, the question is shown again, the person answers, and the run continues in the next round.
HOST: So waiting for a manager costs nothing while you wait.
EXPERT: Right. No program has to sit there and hold its breath.

## Ready-made shapes
HOST: You mentioned ready-made shapes where several agents work together. Is that a different engine?
EXPERT: No, and that is worth knowing. They are just prepared maps, built on the same engine. There are five, and I will only describe the ideas behind a few, because the point is what you would use each for.
HOST: Go ahead.
EXPERT: The first is sequential. Agents are lined up like an assembly line, and each one improves the same conversation and passes it on. Use it when each step builds on the last. The second is concurrent. Several agents work on the same task at the same time, and one stop gathers all the answers. Use it when you want different views on the same material, for example, imagine a legal check and a cost check running in parallel.
HOST: Those both sound like the train.
EXPERT: They are fixed maps, yes. The other shapes have loops where a decision at run time picks who is next. In a handoff, each agent can pass the conversation to another, like a help desk that routes you to a specialist. Microsoft says if the right agent is already obvious from the input, use plain routing in code instead of letting the model hand off. And in a group chat, an orchestrator in the middle decides who speaks next. Microsoft suggests keeping that to three agents or fewer, but it says openly that this is a rule of thumb that has not been measured.
HOST: And the fifth?
EXPERT: A manager that plans, writes down a step-by-step plan, notices when the team is going in circles, and then re-plans. It is meant for open-ended tasks where nobody knows the steps beforehand. And here is the thing to remember about all of them. Even in the loops, the loop is inside the map, so saves still happen after every turn.

## One example from start to finish
HOST: Let's put the expense report on the map.
EXPERT: I will make this one up, so treat it as an illustration. Four stops. First, a stop with plain code that reads the receipts and puts the numbers into a clean form. Second, a stop with an AI agent that compares the numbers with the company policy and writes a short assessment. Third, a stop that asks the manager. Fourth, a stop with plain code that files the report.
HOST: Where does the model decide something?
EXPERT: Only in the second stop, in the judgment and the wording. The order of the stops, the question to the manager, and the filing are fixed. The model cannot skip the manager, because there is no connection that lets it.
HOST: Now the manager is on vacation.
EXPERT: The third stop sends its question with the assessment attached. The round ends and the system writes a save. That save holds the open question, the clean numbers, and what the second stop remembers. Nothing else is waiting. Now the program can shut down. Three days later the manager is back. You start the program, load the save, and the question appears again. The manager says yes, the answer arrives in the next round, and the filing stop runs. The expensive model call from the second stop is not repeated.
HOST: What if the manager says no, add the missing receipt?
EXPERT: Then a connection can lead back to the second stop with that feedback. That is a revision loop. A documented sample caps the number of rounds, so a loop that never ends stops with an error instead of running up costs.
HOST: Let me say it back. The map fixes the order. The model only judges inside one stop. The save lets the whole thing sleep while a human thinks.
EXPERT: That is it.

## When it is worth it
HOST: So when would I choose this over a single agent?
EXPERT: Think of a ladder with steps. At the bottom, a plain function. Above that, one agent with tools, which is often the right default. Above that, a workflow graph. And at the top, the shapes with several agents.
HOST: And what pushes me up a step?
EXPERT: For the workflow graph, four things. The steps are known in advance. You need a guaranteed order. The process must survive a restart. Or a human must approve something in the middle. Expense approvals, document pipelines and anything with a sign-off fit that.
HOST: And several agents?
EXPERT: Only when they truly add something. Parallel work on different parts of a problem can benefit. Strictly sequential reasoning often does not. One research study across many setups found that more agents helped a lot on some tasks and hurt on others, and the pattern depended on the type of task. Another point is cost. One AI lab that built a multi-agent research system reported that such systems used roughly fifteen times the tokens of a normal chat. A token is the small unit of text that models are billed by. That is the lab's own report, but it shows the direction.
HOST: Something for people who build this at customers on Azure?
EXPERT: Two practical points. The saves have to live somewhere, and for several machines the documentation names a cloud database, Cosmos DB, for Python. And package maturity differs between programming languages, so check it before promising a client a date. Also, the old AutoGen project is now archived, and it points new users to Agent Framework.

## Strengths and weaknesses
HOST: Short version of the strengths?
EXPERT: First, control. The order of steps is in your code, so you can read it, test it and explain it. Second, resilience. A long process can crash or wait for days and still continue. Third, one engine. From a simple chain to a manager that plans, it is the same map and the same saves.
HOST: And the weaknesses?
EXPERT: Four. One, a save is not an undo button. If a crash hits in the middle of a round, at least in the Python version, the unfinished round runs again from the previous save. Microsoft states plainly that recovery does not mean each outside action happens exactly once. If a stop sent an email or charged a payment, it may do so twice. So those actions must be safe to repeat, for example by sending a unique request number that the receiving system recognizes.
HOST: In our example, the manager might get the question twice.
EXPERT: Yes, exactly the kind of thing to design for.
HOST: Two?
EXPERT: Saves are tied to the map. If you change the stops or connections, old saves will not load. And checkpoint behavior has changed between releases even after version one. So before you update, let running processes finish, and test with old saves before you point new code at them.
HOST: Three?
EXPERT: Security. In Python, several of the built-in storage options use a format that can run code when it is loaded. The documentation says to treat checkpoint storage as a trust boundary and never to load saves from untrusted or tampered places. Whoever can write to that storage can potentially run code in your system. If that is not acceptable, you can use memory only or write your own storage.
HOST: And four?
EXPERT: Evidence. I found no published measurement that compares these patterns with each other, or with a free agent loop, for cost, speed or accuracy. Microsoft itself tells developers to test for their own use case. So the claim that a fixed map beats a free agent is a reasonable design argument, not a proven result.
HOST: Also worth saying, the model inside each stop is still unpredictable.
EXPERT: Right. Only the route is fixed. What the model writes inside a stop can still vary.

## Closing
HOST: Let me sum up. Agent Framework lets you choose how much of the route the AI decides. With an agent loop, the model chooses every step, like a taxi driver. With a workflow, you draw the map in advance and the model only works inside the stops, like a train on tracks. The system runs the map in rounds and saves its progress after each round, so a process can crash or wait days for a human and then continue. Use a workflow when the steps are known, the order matters, or someone has to approve. And watch out for repeated outside actions, saves that break when you change the map, and the security of where saves are stored.
EXPERT: That is a good summary. One rule to remember. Start at the bottom of the ladder. Use a plain function if it is enough, an agent if the path depends on the conversation, and a workflow when the process has rules. Add more agents only when you have tested that they help on your own task.
HOST: Thanks for listening.
