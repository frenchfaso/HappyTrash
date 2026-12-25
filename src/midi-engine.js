import {BasicMIDI, SoundBankLoader, SpessaSynthProcessor, SpessaSynthSequencer, SpessaLog} from 'spessasynth_core'

export const sampleRate=32000
const blockSize=128
const loopFrames=Math.round(sampleRate*64*60/112)

// The worker renders the menu theme once. Web Audio loops the resulting
// buffer independently of the game's animation and simulation clocks.
export function createPlayer(sf3){
  SpessaLog.setLogLevel(false,false,false)
  const bank=SoundBankLoader.fromArrayBuffer(sf3)
  return function play(midi){
    const song=BasicMIDI.fromArrayBuffer(midi)
    const synth=new SpessaSynthProcessor(sampleRate)
    synth.soundBankManager.addSoundBank(bank,'Garda')
    const seq=new SpessaSynthSequencer(synth)
    seq.skipToFirstNoteOn=false
    seq.loadNewSongList([song])
    seq.loopCount=0
    seq.play()
    const channels=[new Float32Array(loopFrames),new Float32Array(loopFrames)]
    const left=new Float32Array(blockSize),right=new Float32Array(blockSize)
    // Wrap decaying notes and reverb into the start of the loop.
    const tail=Math.round(.6*sampleRate)
    for(let i=0;i<loopFrames+tail;i+=blockSize){
      if(i<loopFrames)seq.processTick()
      left.fill(0);right.fill(0)
      synth.process(left,right)
      for(let j=0;j<blockSize;j++){
        const frame=i+j
        if(frame<loopFrames){
          channels[0][frame]=left[j]
          channels[1][frame]=right[j]
        }else if(frame<loopFrames+tail){
          const k=frame-loopFrames
          const mix=1-k/tail
          channels[0][k]+=left[j]*mix
          channels[1][k]+=right[j]*mix
        }
      }
    }
    return channels
  }
}
