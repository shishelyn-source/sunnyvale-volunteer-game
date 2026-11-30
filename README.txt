SUNNYVALE SOCIAL HUB – VOLUNTEER TRAINING GAME
================================================

HOW TO START
1. Extract the complete Sunnyvale_Volunteer_Game folder.
2. Open index.html in a modern browser.
3. For the most reliable local preview, open the folder in VS Code and use Live Server.
4. Keep the assets folder next to index.html. Do not move or rename individual assets.
5. The Sunnyvale AI Helper opens from the lower-right corner. Its volunteer guide answers work offline; select “Enable free AI” to optionally download the on-device model.

GAME FLOW
1. Preparation scene (new): Alice chooses an outfit, accessories and bag items.
2. Alice completes the illustrated volunteer attendance register and signs in.
3. Existing Scene 1: Alice distributes Word Search sheets and pencils to residents.
4. Existing Scene 2: the view moves closer to the activity table and Alice helps a resident find LOVE in the Word Search puzzle.
5. Scene 3 (new): Alice enters the garden, where three residents need assistance.
6. Alice completes the garden decision report and then fills Time Out on the same attendance register and signs out.

SCENE 3: A WALK IN THE GARDEN
- Use W A S D / arrow keys or the mobile movement buttons, or click the highlighted resident to walk over automatically. The Approach resident button and E key also work.
- Three situations appear in order: a resident has fallen, a resident requests medicine, and a resident requests personal contact details.
- A safe choice earns +1, an unsafe choice loses 1. Each situation can only be scored once. The garden score ranges from -3 to +3 and is included in the existing Decision Score (the preparation score remains separate).
- After each choice, read the explanation and suggested response before continuing. The organiser takes over the fall situation; Alice does not actually lift the resident.
- At the end, review all three decisions and then sign out.

SCENE 3 LEARNING GUIDANCE
- Do not attempt to lift a resident who may be injured; stay nearby and immediately alert staff. In an emergency, follow local emergency procedures.
- Alice is an ordinary volunteer, not authorised to administer medication.
- Keep personal contact details private and use approved communication channels.
- Sources for general guidance: NHS Falls (https://www.nhs.uk/conditions/falls/); Re-engage volunteer boundaries (https://reengage.org.uk/volunteer/resources/training/volunteers-handbook/volunteering-at-re-engage/boundaries-and-managing-expectations/).
- Follow the actual organisation's policies and training in real life.

AI HELPER
- The AI Helper has local guide answers for common questions about activities, conversations, boundaries and the game scenes.
- Optional generative answers use the free, open SmolLM2-360M-Instruct model through Transformers.js. The model runs on the visitor's device; there is no API key or account.
- The first model setup downloads approximately 300 MB of model files from Hugging Face and requires an internet connection. A modern browser is recommended; GPU support makes it faster. Without a working model, the guide answers continue to work.
- Chat text is not sent to an AI server or saved by the game. The model is downloaded only after the visitor chooses to enable it.
- The model may make mistakes. It is not a substitute for the organiser, the hub's safeguarding rules, staff training or emergency procedures. Do not enter personal or sensitive information.
- When opening the game from a local folder, use the VS Code Live Server option above if the browser blocks the AI module. The offline guide still works when the model cannot start.

PREPARATION SCORING
- A suitable confirmed outfit choice: +1 point.
- An unsuitable confirmed outfit choice: -1 point.
- Selected suitable accessories: +1 point each.
- Selected unsuitable accessories: -1 point each.
- A context-dependent watch choice is explained but does not change the score.
- Suitable selected bag items: +1 point each.
- Unsuitable selected bag items: -1 point each.
- Unselected optional items do not change the score.
- The score is kept in the current browser session and is not uploaded to a server.

ATTENDANCE REGISTER
- Name and Time In are required to sign in.
- Time Out is completed after the volunteering scenes.
- Time Out must be later than Time In on the same day.
- The register is stored only in page memory for this simulation.

ASSET FOLDERS
assets/backgrounds/  – the bedroom, social hub and garden backgrounds
assets/characters/   – Alice, five residents and the organiser
assets/clothing/     – original cartoon SVGs for tops, trousers and shoes
assets/accessories/  – original cartoon SVGs for accessories
assets/items/        – original cartoon SVGs for backpack and belongings
assets/ui/           – attendance register illustration
assets/js/           – preparation and garden scene logic
assets/css/          – garden interface styles
assets/js/chatbot.js – chat widget and local volunteer guide
assets/js/chatbot-worker.js – optional on-device language model
assets/css/chatbot.css – fixed lower-right chat interface

DEVELOPER NOTE: add_preparation.py is the original historical generation script; do not rerun it over the updated index.html. Edit index.html and assets/js/garden.js directly to modify Scene 3.

IMPORTANT
The clothing and safety guidance in this simulation is general educational guidance. A real volunteer must follow the actual social hub's dress code, infection-control rules, safeguarding procedures and organiser instructions.
