import { useEffect, useRef } from "react";
import { Link, useSearch } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionCover } from "@/components/layout/SectionCover";
import {
  occasions,
  products,
  recipeHref,
  recipes,
  votedMenu,
  type FoodSource,
  type Recipe,
} from "@/data/sapori";
import { wordById } from "@/lib/vocabolario";
import "./sapori.css";

const recipeById = new Map(recipes.map((recipe) => [recipe.id, recipe]));

function Source({ source }: { source: FoodSource }) {
  return (
    <a className="sp-source" href={source.url} target="_blank" rel="noopener noreferrer">
      {source.label} <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

function Words({ ids }: { ids: string[] }) {
  return (
    <ul className="sp-words">
      {ids.map((id) => {
        const word = wordById.get(id)!;
        return (
          <li key={id}>
            <Link href={"/vocabolario/?voce=" + encodeURIComponent(id)}>
              <b>{word.lemma.toLocaleLowerCase("it")}</b> {word.italian}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function RecipePage({ recipe }: { recipe: Recipe }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo?.({ top: 0, behavior: "instant" });
  }, [recipe]);
  const next = recipes[(recipes.indexOf(recipe) + 1) % recipes.length];
  return (
    <article className="sp-page">
      <div className="sp-top">
        <Link href="/sapori/">
          <ArrowLeft size={18} aria-hidden /> Sapori
        </Link>
      </div>
      <h1 ref={heading} tabIndex={-1}>
        {recipe.name}
      </h1>
      <p className="sp-what">{recipe.what}</p>
      {recipe.story.map((paragraph) => (
        <p className="sp-testo" key={paragraph}>
          {paragraph}
        </p>
      ))}
      <div className="sp-recipe">
        <section aria-labelledby="sp-serve">
          <h2 id="sp-serve">Che cosa serve</h2>
          {recipe.serves && <p className="sp-serves">Per {recipe.serves}</p>}
          <ul>
            {recipe.ingredients.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="sp-fare">
          <h2 id="sp-fare">Come si fa</h2>
          <ol>
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
      {recipe.note && <p className="sp-nota">{recipe.note}</p>}
      {recipe.words && <Words ids={recipe.words} />}
      <section aria-labelledby="sp-fonti">
        <h2 id="sp-fonti">Da dove viene</h2>
        {recipe.sources.map((source) => (
          <Source key={source.url} source={source} />
        ))}
      </section>
      <Link className="sp-next" href={recipeHref(next.id)}>
        <small>Un’altra ricetta</small>
        <strong>{next.name}</strong>
        <ArrowRight size={20} aria-hidden />
      </Link>
    </article>
  );
}

export function Sapori() {
  const id = new URLSearchParams(useSearch()).get("ricetta");
  const selected = id ? recipeById.get(id) : undefined;
  if (selected) return <RecipePage recipe={selected} />;
  return (
    <div className="sp-page">
      <SectionCover section="tradizioni" title="Sapori" accent="del Lametino">
        <p>Ricette con le dosi, e chi mangiava che cosa, quando e dove.</p>
      </SectionCover>

      <section aria-labelledby="sp-ricette">
        <h2 id="sp-ricette">Ricette</h2>
        <ul className="sp-list">
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <Link href={recipeHref(recipe.id)}>
                <strong>{recipe.name}</strong>
                <small>{recipe.what}</small>
                <ArrowRight size={18} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="sp-menu" aria-labelledby="sp-menu">
        <h2 id="sp-menu">I piatti scelti dalla città</h2>
        <p>{votedMenu.text}</p>
        <ol>
          {votedMenu.dishes.map((dish) => (
            <li key={dish}>{dish}</li>
          ))}
        </ol>
        <Source source={votedMenu.source} />
      </section>

      <section aria-labelledby="sp-occasioni">
        <h2 id="sp-occasioni">Quando si mangiava</h2>
        {occasions.map((occasion) => (
          <article className="sp-occasion" key={occasion.id}>
            <h3>{occasion.title}</h3>
            <p className="sp-testo">{occasion.text}</p>
            {occasion.words.length > 0 && <Words ids={occasion.words} />}
            {occasion.recipes?.map((key) => {
              const recipe = recipeById.get(key)!;
              return (
                <Link className="sp-more" key={key} href={recipeHref(key)}>
                  Ricetta · {recipe.name} <ArrowRight size={16} aria-hidden />
                </Link>
              );
            })}
            {occasion.source && <Source source={occasion.source} />}
          </article>
        ))}
      </section>

      <section aria-labelledby="sp-prodotti">
        <h2 id="sp-prodotti">Prodotti</h2>
        <ul className="sp-products">
          {products.map((product) => (
            <li key={product.id}>
              <h3>{product.name}</h3>
              <p className="sp-testo">{product.text}</p>
              <Source source={product.source} />
            </li>
          ))}
        </ul>
      </section>

      <p className="sapori-nota">
        Raccolta parziale, senza fini commerciali. Se la tua famiglia fa una di
        queste ricette in un altro modo, <Link href="/contatti/">raccontacelo</Link>.
      </p>
    </div>
  );
}
