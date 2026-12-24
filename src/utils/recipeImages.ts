import type { ImageSourcePropType } from "react-native"

const RECIPE_IMAGES: Record<string, ImageSourcePropType> = {
    "pates-thon.jpg": require("@assets/images/recipes/pates-thon.jpg"),
    "riz-saute.jpg": require("@assets/images/recipes/riz-saute.jpg"),
    "omelette-patates.jpg": require("@assets/images/recipes/omelette-patates.jpg"),
    "chili-express.jpg": require("@assets/images/recipes/chili-express.jpg"),
    "tomate-mozza.jpg": require("@assets/images/recipes/tomate-mozza.jpg"),
    "veloute-carottes.jpg": require("@assets/images/recipes/veloute-carottes.jpg"),
    "bruschetta.jpg": require("@assets/images/recipes/bruschetta.jpg"),
    "concombre-yaourt.jpg": require("@assets/images/recipes/concombre-yaourt.jpg"),
    "gateau-yaourt.jpg": require("@assets/images/recipes/gateau-yaourt.jpg"),
    "mousse-chocolat.jpg": require("@assets/images/recipes/mousse-chocolat.jpg"),
    "crepes-sucrees.jpg": require("@assets/images/recipes/crepes-sucrees.jpg"),
    "pommes-cannelle.jpg": require("@assets/images/recipes/pommes-cannelle.jpg"),
    "porridge-banane.jpg": require("@assets/images/recipes/porridge-banane.jpg"),
    "pancakes-banane.jpg": require("@assets/images/recipes/pancakes-banane.jpg"),
    "pain-perdu.jpg": require("@assets/images/recipes/pain-perdu.jpg"),
    "oeufs-brouilles.jpg": require("@assets/images/recipes/oeufs-brouilles.jpg"),
    "houmous.jpg": require("@assets/images/recipes/houmous.jpg"),
    "wrap-thon.jpg": require("@assets/images/recipes/wrap-thon.jpg"),
    "croque-monsieur.jpg": require("@assets/images/recipes/croque-monsieur.jpg"),
    "energy-balls.jpg": require("@assets/images/recipes/energy-balls.jpg"),
}

export function getLocalRecipeImage(imageName: string): ImageSourcePropType | null {
    return RECIPE_IMAGES[imageName] ?? null
}
