import { readFile, writeFile } from 'node:fs/promises'

const generatedGradleFiles = [
  'android/app/capacitor.build.gradle',
  'android/capacitor-cordova-android-plugins/build.gradle'
]
for (const file of generatedGradleFiles) {
  let content = await readFile(file, 'utf8')
  const patched = content.replace(/JavaVersion\.VERSION_21/g, 'JavaVersion.VERSION_17')
  if (!patched.includes('JavaVersion.VERSION_17')) throw new Error(`${file} did not contain a generated Java compatibility setting`)
  await writeFile(file, patched)
}
console.log('Capacitor-generated Android compile targets are set to Java 17.')
