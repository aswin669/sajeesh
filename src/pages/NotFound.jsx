import { Link } from "react-router";
import { Page } from "../components/Page.jsx";
import { Stagger, Label, Scramble, Arrow } from "../components/Text.jsx";

export default function NotFound() {
  return (
    <Page title="Not found" className="NotFound">
      <Label data-fade>Error 404</Label>
      <h1><Stagger as="span" className="Stagger--display" delay={0.1}>Lost in the noise.</Stagger></h1>
      <Link to="/" className="Button" data-fade><Scramble text="Back home" onMount={false} /><Arrow /></Link>
    </Page>
  );
}
