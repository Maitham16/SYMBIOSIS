# SYMBIOSIS

Can a group learn to open a shell together? What happens when new arrivals eat without contributing? Inspect 96 animated 3D crabs across 12 islands and replay 300 tides under different food-sharing rules.

[Download the complete project](https://github.com/Maitham16/SYMBIOSIS/archive/refs/heads/main.zip) · [Download the coding starter](https://github.com/Maitham16/SYMBIOSIS/archive/refs/tags/starter.zip)

## Run

Extract the complete project and open index.html in a modern browser with WebGL 2. Everything runs locally. No server, API key, account or model weights are required. The starter provides the interface and rendering library for writing the JavaScript along with the film.

Use Node.js 20 or newer to run the simulation in Terminal.

    node check.js 1
    node check.js 60
    node check.js 61
    node --test tests.cjs

## Run the experiment

- Press Play, drag the timeline, or enter a tide and press Enter. Drag the lagoon to orbit. Scroll to zoom.
- Choose First shut shell to find the first failure after tide 60. Click a numbered seat. A bar below it indicates a pull. The Crab camera faces its occupant. Watch the ID because crabs move and seats can change hands.
- Step forward once and compare Equal shares with With memory. Check food received by seats 1 and 5 on shell 5.
- Jump to End. Change the pull requirement, visitor count or learning setting independently. Use New lagoon for a different seed and Reset to return to lagoon 41. Export CSV saves both histories.

## Rules and limits

The simulation in lagoon.js uses a simple reinforcement heuristic. A resident starts with even odds of pulling. Each turn fades its preference by 9 percent. Success after pulling adds 0.45. Pulling unsuccessfully costs 0.14. A waiting crab adds 0.8 if one extra pull would have opened the shell and loses 0.25 if it ate without helping. A bounded logistic function turns the preference into a probability. Learning off freezes it at 0.5. Visitors always wait.

The first 60 tides use equal division in both histories. On tide 61, arrivals replace randomly selected residents and retain the energy in those seats. Both groups have an energy ceiling of 22, pay 1.42 per tide and spend another 0.48 if they pull. A shell yields 17 food if it reaches its threshold. In the memory branch the allocation weight becomes 0.12 plus 0.88 times previous credit. Credit starts at 0.5 and updates to 75 percent of its old value plus 0.25 for a pull. This is a shared record of contribution. The agents have no individual recognition of other crabs.

Snapshots show the meal before departures. Every fourth tide some seats exchange occupants. Crabs with exhausted energy leave, as do some aged 36 tides and older. Vacant seats can be filled by offspring of crabs with at least 16 energy, chosen in proportion to energy. The parent splits its energy with the child. The child inherits type and half the preference. The visualizer in reef.js and inspection controls in studio.js use the saved results.

These rules reward helping in specific ways. The simulation tests their consequences. It does not show that real animals behave this way or that cooperation always wins.

## Lagoon 41 at tide 300

| Learning | Visitors at tide 61 | Pulls required | Division | Residents | Visitors |
| --- | ---: | ---: | --- | ---: | ---: |
| On | 24 | 3 | Equal | 0 | 0 |
| On | 24 | 3 | Memory | 96 | 0 |
| On | 24 | 2 | Equal | 52 | 44 |
| On | 0 | 3 | Equal | 96 | 0 |
| Off | 24 | 3 | Memory | 0 | 0 |

## License

MIT. The included Three.js build has its own MIT notice in assets/THREE-LICENSE.txt.
