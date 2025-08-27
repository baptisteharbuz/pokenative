export const formatStatName = (statName: string): string => {
    switch (statName) {
        case 'hp':
            return 'HP';
        case 'attack':
            return 'ATQ';
        case 'defense':
            return 'DEF';
        case 'special-attack':
            return 'SATQ';
        case 'special-defense':
            return 'SDEF';
        case 'speed':
            return 'VIT';
        default:
            return statName.charAt(0).toUpperCase() + statName.slice(1);
    }
};