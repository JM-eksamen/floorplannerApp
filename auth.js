import { useState, useEffect } from 'react'
import { View, Text, TextInput, Pressable } from 'react-native'
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from './firebase';

const felt = { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 6, padding: 8, marginBottom: 8 }
const knap = { backgroundColor: '#e2e8f0', padding: 8, marginBottom: 8 }
const overskrift = { fontSize: 18, fontWeight: 'bold', marginBottom: 8 }
const roed = { color: '#b91c1c', marginBottom: 8 }

export default function Auth() {
  const [bruger, setBruger] = useState(null)
  const [email, setEmail] = useState('')
  const [kode, setKode] = useState('')
  const [fejl, setFejl] = useState('')

  useEffect(() => onAuthStateChanged(auth, setBruger), [])

  async function logInd() {
    setFejl('')
    try {
      await signInWithEmailAndPassword(auth, email, kode)
    } catch (e) {
      setFejl('Forkert e-mail eller adgangskode')
    }
  }

  async function opretKonto() {
   
    // vis beskeden, når e-mailen allerede har en konto
    try {
      await createUserWithEmailAndPassword(auth, email, kode)
    } catch (e) {
        if (e.code === 'auth/email-already-in-use') setFejl('Den e-mail har allerede en konto');
    }
  }

  async function logUd() {
    await signOut(auth)
  }

  return (
    <View testID="root">
      <Text testID="hvem" style={overskrift}>{bruger ? 'Logget ind som ' + bruger.email : 'Ikke logget ind'}</Text>
      <Text testID="fejl" style={roed}>{fejl}</Text>
      {bruger ? (
        <View>
          <Pressable role="button" style={knap} testID="logud" onPress={logUd}>
            <Text>Log ud</Text>
          </Pressable>
        </View>
      ) : (
        <View>
          <TextInput testID="emailfelt" placeholder="E-mail" style={felt} value={email} onChangeText={setEmail} autoCapitalize="none" />
          <TextInput testID="kodefelt" placeholder="Adgangskode" style={felt} value={kode} onChangeText={setKode} secureTextEntry />
          <Pressable role="button" style={knap} testID="logind" onPress={logInd}>
            <Text>Log ind</Text>
          </Pressable>
          <Pressable role="button" style={knap} testID="opret" onPress={opretKonto}>
            <Text>Opret konto</Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}