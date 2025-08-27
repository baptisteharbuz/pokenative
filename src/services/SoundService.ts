import { Audio } from 'expo-av';

const POKEMON_CRIES_BASE_URL = 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest';

export interface AudioPlaybackOptions {
    volume?: number;
    isLooping?: boolean;
    shouldPlay?: boolean;
}

export class SoundService {
    static getPokemonCryUrl(pokemonId: number): string {
        return `${POKEMON_CRIES_BASE_URL}/${pokemonId}.ogg`;
    }

    static async createSoundFromUrl(url: string, options: AudioPlaybackOptions = {}): Promise<Audio.Sound> {
        const defaultOptions = {
            shouldPlay: false,
            volume: 0.7,
            isLooping: false,
            ...options
        };

        const { sound } = await Audio.Sound.createAsync(
            { uri: url },
            defaultOptions
        );

        return sound;
    }

    // Jouer un son
    static async playSound(sound: Audio.Sound): Promise<void> {
        await sound.playAsync();
    }

    // Arrêter et décharger un son
    static async unloadSound(sound: Audio.Sound): Promise<void> {
        await sound.unloadAsync();
    }

    // Configurer le mode audio global
    static async setupAudioMode(): Promise<void> {
        await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            interruptionModeIOS: 1,
            playsInSilentModeIOS: true,
            interruptionModeAndroid: 1,
            shouldDuckAndroid: true,
            staysActiveInBackground: false,
            playThroughEarpieceAndroid: false
        });
    }

    // Vérifier le statut de lecture d'un son
    static async getSoundStatus(sound: Audio.Sound): Promise<any> {
        return await sound.getStatusAsync();
    }
}