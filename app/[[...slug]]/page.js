import App from "../../components/App";
import { PRODUCT } from "../../product.config";

// Every address (/, /inbox, /appointments …) renders the same app; the engine picks the screen from the URL.
export default function Page() {
  return <App product={PRODUCT} />;
}
