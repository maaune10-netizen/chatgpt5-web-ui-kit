import { Row, SectionTitle, SelectPill } from './ui';

export default function GeneralPage() {
  return (
    <div>
      <SectionTitle>General</SectionTitle>
      <Row
        title="App language"
        hint="Choose the language for menus and controls"
        right={<SelectPill label="App language" initial="Auto detect" options={["Auto detect", "Bahasa Melayu", "bosanski", "Burmese", "català", "čeština", "dansk", "Deutsch", "eesti", "English", "español (España)", "español (Latinoamérica)", "Filipino", "français (Canada)", "français (France)", "Georgian", "Hindi", "hrvatski", "Icelandic", "Indonesia", "italiano", "Kiswahili", "latviešu", "lietuvių", "Macedonian", "magyar", "Mongolian", "Nederlands", "norsk bokmål", "polski", "português (Brasil)", "português (Portugal)", "română", "shqip", "slovenčina", "slovenščina", "Somali", "suomi", "svenska", "Tiếng Việt", "Türkçe"]} />}
      />
      <Row
        title="Send message"
        hint="Choose when Enter sends a prompt or inserts a new line"
        right={<SelectPill label="Send message" initial="Enter" options={["Enter", "^ + Enter for multiline prompts", "^ + Enter always"]} />}
      />
    </div>
  );
}
