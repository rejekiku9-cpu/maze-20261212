# EMBERWAY Differentiation Notes

## Core Gameplay Loop

**Lantern-lit maze descent with fog-of-war**: The player navigates downward through procedurally generated mazes while a lantern provides limited illumination. As oil depletes, the fog of war engulfs more of the maze, creating an intensifying survival challenge.

**Beacon pillars**: Golden beacon pillars placed throughout each level emit light that penetrates the fog, serving as visual anchors and navigation aids.

## Tools

**One-shot compass-glimpse tool**: Reveals a single path from the player's current position to the exit. The path overlay disappears after use.

**Flare burst**: A throwable flare that briefly illuminates a large area, useful for revealing hidden paths or embers.

## Maze Structure

**Braided maze layout**: Levels feature multiple paths with strategic bottlenecks. Starting from level 3, locked gates require collecting keys scattered throughout earlier sections.

**Gates and keys**: Locked gates block progression until the player finds and collect the corresponding key.

## Progression Systems

**Minimap trail**: A trail on the minimap shows the player's past path through the maze.

**Timer + score HUD**: Real-time timer tracks completion speed. Score is calculated from embers collected, time remaining, and other bonuses.

**Per-level growth**: Maze dimensions grow from 15x11 on level 1 to 27x19 by level 7, increasing in complexity and scale.

## Key Mechanics

- Oil-based lantern that drains over time and when moving
- Ember collection for score bonuses
- Firefly oil restoration
- Exit visibility threshold for exit beacon
- Run tracker for persistent stats