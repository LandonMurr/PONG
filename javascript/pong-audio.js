/*This File creates the sound file players and their default properties
If you create a new player, be sure to import it at the top of index.js!
*/

//import * as Tone from "../lib/Tone.js";

class soundFile {
  constructor(file, deferPlay) {
    //this.deferPlay = false;
    this.player = new Tone.Player({
      url: "./sounds/" + file,
      loop: false,
      autostart: false
    }).toMaster();
  }
  //Play function also with pre-stop and deferred playing
  play() {
    //defer playback if sound isn't finished loading
    if (this.player.loaded === true) {
      this.deferPlay = false;
      this.player.stop();
      this.player.start();
    } else {
      this.deferPlay = true;
    }
  }
  //Stop function that may have easier syntax
  stop() {
    this.player.stop();
  }
}

//Try to play sounds that had their playback deferred
export function playDeferredSounds() {
  for (var i = 0; i < soundArray.length; i++) {
    if (soundArray[i].deferPlay === true) {
      soundArray[i].play();
    }
  }
}

export var soundArray = []; //list of sounds loaded

//Here is where all the Sound File Players Start

export var wallSound = new soundFile("silence.mp3"); //load sound
soundArray.push(wallSound); //add sound to list of sounds

export var paddleSound = new soundFile("silence.mp3");
soundArray.push(paddleSound);

export var scoreSound = new soundFile("silence.mp3");
soundArray.push(scoreSound);

export var ambientSound = new soundFile("dizzy_sound.mp3");
soundArray.push(ambientSound);
ambientSound.player.loop = true; //turn on looping
ambientSound.player.volume.value = -20; //turn down volume

export var adventureMusic = new soundFile("silence.mp3");
soundArray.push(adventureMusic);
adventureMusic.player.loop = true;
adventureMusic.player.volume.value = -16;

export var villageMusic = new soundFile("silence.mp3");
soundArray.push(villageMusic);
villageMusic.player.loop = true;
villageMusic.player.volume.value = -16;

// Reverb node used only by collision sound effects.
export var sfxReverb = new Tone.Reverb({ decay: 1.5, wet: 0.35 }).toMaster();

//--------------------------------------------------------------
// Randomized sound player: picks a random file from a list each
// time play() is called. Drop additional sound files
// (mp3 / wav / ogg / aac, etc.) into ./sounds/effects/ and add their
// filenames to the arrays below to expand the pool.
//--------------------------------------------------------------
// Shared collision sound: one current sound that both paddle and wall hits play.
// On paddle hit: play current sound, then pick a new random one.
// On wall hit:   play current sound only (don't change it).
class CollisionSoundManager {
  constructor(files) {
    this.sounds = files.map(file => {
      const s = new soundFile(file);
      // Route collision SFX through reverb instead of straight to Master
      s.player.disconnect();
      s.player.connect(sfxReverb);
      return s;
    });
    // register every underlying sound so deferred playback works
    this.sounds.forEach(s => soundArray.push(s));
    this.currentSound = null;
    this.selectSound();
  }
  selectSound() {
    const loaded = this.sounds.filter(s => s.player.loaded === true);
    const candidates = loaded.length > 0 ? loaded : this.sounds;
    this.currentSound = candidates[Math.floor(Math.random() * candidates.length)];
  }
  // Play current sound, then pick a new random one for next time.
  playPaddle() {
    if (this.currentSound) this.currentSound.play();
    this.selectSound();
  }
  // Play current sound without changing it.
  playWall() {
    if (this.currentSound) this.currentSound.play();
  }
  stop() {
    this.sounds.forEach(s => s.stop());
  }
}

// Single shared instance used by both paddle and wall hits.
export var collisionSound = new CollisionSoundManager([
  "effects/brick.mp3",
  "effects/clap.mp3",
  "effects/clink.mp3",
  "effects/drip.mp3",
  "effects/glass_break.mp3",
  "effects/heartbeat.mp3",
  "effects/pingpong.mp3",
  "effects/ride_cymbal.mp3",
  "effects/sonar.mp3",
  "effects/woodblock.mp3"
]);
