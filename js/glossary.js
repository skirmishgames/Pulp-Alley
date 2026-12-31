// glossary.js
// Glossary tab: Dave's glossary of common Pulp Alley terms (pages 140-141).
// Row layout: [term, definition, Core Rules page reference]. Definitions are our
// own data, so the <em> tags in them are rendered as HTML.

(function () {
  const GLOSSARY = [
    ["Action", "An activity performed during a character's activation, such as attempting a Plot Point or using an ability designated as an Action. Moving and fighting are not Actions.", "p. 51"],
    ["Bonus/Penalty", "A temporary increase or decrease in the number of dice you roll. If your number of dice is reduced below 1 due to modifiers, then you cannot roll any dice.", "p. 3"],
    ["Bot", "A league or character in Solo play that is not fully controlled by the player. The bot league is commonly the player’s opponent during a Solo scenario.", "p. 89"],
    ["Challenge", "A test requiring a character to roll a specified number of successes using one of the permitted skills. The most common types of Challenges are perils and plot points.", "p. 47"],
    ["Character", "An individual represented by a miniature and defined by a profile containing skills, abilities, and traits.", "p. 6"],
    ["Clearly Win", "A character clearly wins a fight when the enemy suffers an injury and the character does not suffer an injury.", "p. 37"],
    ["Colleagues", "Characters on the same League roster, including the Leader. Temporary characters, such as Backup, are not colleagues.", "p. 8"],
    ["Cover", "Protection used to avoid injury during a Shootout.", "p. 66"],
    ["Director", "The player who controls the order of activations by selecting which player activates a ready character.", "pp. 1-2, 34, 37"],
    ["Discard", "To remove a card from your Fortune Hand and place it face-up in the discard pile, often as the cost of an ability or effect. Unless an effect specifies a <em>random</em> card, you can choose which card you remove.", "p. 35"],
    ["Disengage", "The <em>option</em> to move 1” away (sometimes referred to as a Dodge Move) after using Dodge for a fight or peril, if you also avoid taking any hits. You may also disengage when you recover from being down.", "p. 57"],
    ["Enemy", "Any character belonging to an opposing league or party. NPCs normally consider all player characters enemies.", "pp. 88, 92"],
    ["Engaged", "A character in base-to-base contact with one or more enemies is engaged.", "pp. 39, 61"],
    ["Fight", "Combat between characters, resolved as either a brawl (engaged enemies) or a shootout (ranged attack). Both characters participate in the fight, even if they do not roll any dice.", "p. 58"],
    ["Friendly", "Any character belonging to your league, including temporary Backup. In co-op play, all characters in the same party are friendly. NPCs normally consider other NPCs friendly.", "pp. 88, 92"],
    ["Injured", "A character that is below their starting Health level. An injured character cannot roll dice higher than their current Health.", "p. 49"],
    ["No-Dice", "A skill rating indicating that a character can never roll that skill. Challenges requiring it automatically fail, regardless of modifiers.", "p. 3"],
    ["Opponents", "In a multiplayer scenario, all other players are normally opponents and all other characters are enemies.", "p. 88"],
    ["Party", "Two or more players may form a party to play co-op. Members of the same party are friendly (not opponents or enemies).", "p. 88"],
    ["Position", "A special type of plot point that remains on the table after it is passed, and may have additional special rules based on the scenario.", ""],
    ["Ready", "A character is ready before and during their activation. A character that is down never counts as being ready.", "p. 37"],
    ["Rushing", "Moving into contact with an enemy, resulting in a Brawl. Importantly, any type of movement can be used to rush an enemy.", "p. 43"],
    ["Shift Up/Down", "When a modifier shifts your dice up or down, you must roll the next higher/lower dice-type to a maximum of d12 and minimum of d6—if your dice-type shifts lower than d6 then you cannot roll any dice.", "p. 3"],
    ["Special Attack", "An action that creates a peril (including bursts) or targets an enemy. An effect that prohibits attacks also prohibits special attacks.", "p. 51"],
    ["X (Rule of X)", "A random value determined by drawing the top card from the Fortune or Solo deck and revealing it to all players. The value for X is the number in the bottom left.", "p. 46"]
  ];

  const list = document.getElementById('gl-list');
  if (!list) return;
  const searchEl = document.getElementById('gl-search');
  const countEl = document.getElementById('gl-count');
  const emptyEl = document.getElementById('gl-empty');
  const norm = s => s.toLowerCase().replace(/<[^>]*>/g, '').replace(/['\u2019]/g, '');

  function render() {
    const tokens = norm(searchEl.value).split(/\s+/).filter(Boolean);
    // Term matches come first, then matches inside a definition.
    const inTerm = [], inText = [];
    GLOSSARY.forEach(row => {
      const term = norm(row[0]), all = term + ' ' + norm(row[1]);
      if (tokens.every(t => term.includes(t))) inTerm.push(row);
      else if (tokens.every(t => all.includes(t))) inText.push(row);
    });
    const hits = inTerm.concat(inText);
    list.innerHTML = hits.map(([term, text, page]) =>
      `<div class="gl-entry"><dt>${term}</dt><dd>${text}` +
      (page ? ` <span class="gl-page">Core Rules ${page}</span>` : '') + `</dd></div>`).join('');
    countEl.textContent = `Showing ${hits.length} of ${GLOSSARY.length} terms.`;
    emptyEl.style.display = hits.length ? 'none' : '';
  }

  searchEl.addEventListener('input', render);
  render();
})();
