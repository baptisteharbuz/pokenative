import { Audio } from 'expo-av';
import { AudioPlaybackOptions, SoundService } from '../services/SoundService';

export class SoundController {
    private static currentSound: Audio.Sound | null = null;
    private static isInitialized: boolean = false;

    // Initialiser la configuration audio
    static async initialize(): Promise<boolean> {
        try {
            if (!this.isInitialized) {
                await SoundService.setupAudioMode();
                this.isInitialized = true;
            }
            return true;
        } catch (error) {
            console.error('Erreur lors de l\'initialisation audio:', error);
            return false;
        }
    }

    // Jouer le cri d'un Pokémon avec gestion de l'état
    static async playPokemonCry(pokemonId: number): Promise<boolean> {
        try {
            await this.cleanup();

            const cryUrl = SoundService.getPokemonCryUrl(pokemonId);
            
            const playbackOptions: AudioPlaybackOptions = {
                shouldPlay: true,
                volume: 0.7,
                isLooping: false
            };

            this.currentSound = await SoundService.createSoundFromUrl(cryUrl, playbackOptions);
            
            this.currentSound.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded && status.didJustFinish) {
                    this.cleanup();
                }
            });

            return true;
        } catch (error) {
            console.error('Erreur lors de la lecture du cri du Pokémon:', error);
            await this.cleanup();
            return false;
        }
    }

    // Nettoyer les ressources audio actuelles
    static async cleanup(): Promise<void> {
        if (this.currentSound) {
            try {
                await SoundService.unloadSound(this.currentSound);
            } catch (error) {
                console.error('Erreur lors du nettoyage audio:', error);
            } finally {
                this.currentSound = null;
            }
        }
    }

}