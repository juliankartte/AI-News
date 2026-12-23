# Themen

## Warteschlange
- Entra Agent ID: Identität und Zero Trust für KI-Agenten — wie Least Privilege für einen autonomen Agenten aussieht, der im Namen eines Nutzers handelt (On-Behalf-Of, Token-Exchange), und was Agenten-Identität von einem Service Principal unterscheidet. Auf OAuth-Konzepte und Berechtigungsmodell fokussieren, keine Preise oder SKUs nennen.
- MCP wird zustandslos: was sich in der MCP-Spezifikation 2026-07-28 ändert (kein Initialize-Handshake, keine `Mcp-Session-Id`, Metadaten pro Anfrage, `server/discover`, MRTR für Rückfragen) — warum Sticky Sessions das Skalierungsproblem waren und was dafür aufgegeben wird. Anschluss an die MCP-Apps-Folge. Exakte Header- und Feldnamen gegen den Spec-Text prüfen.
- Agentjacking: wie ein gefälschter Fehlerbericht über einen MCP-Server einen Coding-Agenten übernimmt (indirekte Prompt Injection) — warum Modelle Daten und Anweisungen nicht trennen können und welche Architekturen helfen (CaMeL, Privilegtrennung, Rule of Two) statt Filtern. Zahlen der Entdecker (z. B. 85 % Erfolgsquote) als Herstellerangabe kennzeichnen.
- Decision-Modelle: kleine, spezialisierte Modelle für Routing, Klassifikation und Scoring statt eines großen Modells, und wann sich das lohnt
- Agent Skills und Progressive Disclosure: beim Start nur Name und Beschreibung im Kontext, Volltext erst bei Bedarf; "Skills over MCP" — wann ein Skill ein Tool oder einen langen System-Prompt schlägt und was schiefgeht, wenn Clients Resources nicht unterstützen
- Anatomie einer Agent-Harness: Schleife aus Modellaufruf, Tool-Ausführung, Sandbox, Kontextverwaltung und Wiederherstellung — welche Teile Qualität und Kosten bestimmen und warum ein Harness-Wechsel Benchmark-Ergebnisse verschiebt. Aus mehreren Quellen zusammensetzen (Anthropic, OpenAI, Microsoft); selbstverbessernde Harnesses weglassen, weil in der RSI-Folge behandelt.
- Context Rot, Compaction und Memory: wie lange laufende Agenten kohärent bleiben (Zusammenfassung, Tool-Result-Clearing, Memory außerhalb des Fensters) und wann eine Zusammenfassung genau die Details verliert, die später gebraucht werden. Neben Anthropic auch OpenAI- und Microsoft-Sicht berücksichtigen.
- A2A v1.0: wenn Agenten an Agenten delegieren und warum das nicht MCP ist (Agent Cards, Task-Zustandsautomat, Streaming, opake Remote-Agenten), mit den neuen Angriffsflächen. Governance-Daten der Quellen widersprechen sich, im Skript nicht datieren.
- Hybrid Attention: warum offene Modelle lineare und Full-Attention-Layer mischen (Gated DeltaNet, Kimi Delta Attention, Sparse/MLA) — was man bei Kontext und KV-Cache gewinnt und beim Recall verliert. Layerzahlen und aktive Parameter weichen zwischen Quellen ab, Modellkarten direkt prüfen.
- Too Many Tools: Tool Search und Toolboxes statt hunderter Tool-Schemas im Prompt — ab wie vielen Tools sich Suche lohnt, was sie an Genauigkeit kostet und warum echte Einsparungen kleiner sind als die Headline (Herstellerangaben vs. Messung).
- Reinforcement Learning as a Service in Foundry: Umgebungen, Rollouts und Trajektorien — was eine RL-Umgebung ausmacht (Beobachtung, Aktion, Belohnung) und wann RL statt Fine-Tuning oder Prompt-Optimierung lohnt. Status Preview, entsprechend vorsichtig formulieren.

## Vorschläge
- RLVR (Reinforcement Learning with Verifiable Rewards) — was es kann und ob es Fähigkeiten erweitert oder nur schärft
- GEPA und reflektive Prompt-Optimierung — wie Textfeedback statt Skalar-Reward Prompts evolvieren lässt, im Vergleich zu RL mit GRPO
- Reward Hacking und Evaluator-Gaming — dokumentierte Fälle (DGM, AlphaEvolve, Frontier-Modelle) und wie man Evaluatoren härtet
- Model Collapse und synthetische Daten — wann Training auf eigenen Outputs funktioniert (Akkumulation, Verifier-Filter) und wann nicht
- Checkpoint-Sicherheit und Idempotenz in Agenten-Workflows — Pickle-Deserialisierung als Angriffsfläche und warum Wiederaufnahme keine Exactly-once-Semantik für externe Seiteneffekte liefert
- Multi-Agent vs. Single-Agent: wann zusätzliche Agenten messbar helfen — Skalierungsstudien (Aufgabenform, Fehlerverstärkung, Token-Kosten) statt Bauchgefühl
- Durable Execution für KI-Agenten (Durable Task, Azure Functions) — wie Replay-basierte Ausführung sich von Framework-Checkpoints unterscheidet

## Zurückgestellt
