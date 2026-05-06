const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'node_modules', 'expo-modules-core', 'android', 'build.gradle');

if (!fs.existsSync(filePath)) {
  console.log('expo-modules-core not found, skipping patch');
  process.exit(0);
}

let content = fs.readFileSync(filePath, 'utf8');

// Pattern qui matche la versionsMap actuelle (avec guillemets doubles et indentation)
const oldMap = `      def versionsMap = [
        "1.9.24": "1.5.14",
        "1.9.25": "1.5.15",
      ]`;

const newMap = `      def versionsMap = [
        "1.9.24": "1.5.14",
        "1.9.25": "1.5.15",
      ]`;

if (content.includes(oldMap)) {
  content = content.replace(oldMap, newMap);
  fs.writeFileSync(filePath, content);
  console.log('✅ Patched expo-modules-core build.gradle');
} else if (content.includes(newMap)) {
  console.log('✅ Already patched');
} else {
  console.log('⚠️ Could not find versionsMap to patch');
  console.log('Looking for:', oldMap);
  process.exit(1);
}