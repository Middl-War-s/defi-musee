import type { Exhibition } from "../types";

export const exhibitions: Exhibition[] = [
  // ── Environnement ──────────────────────────────────────────────
  {
    id: "accord-de-paris",
    roomId: "environnement",
    title: "L'Accord de Paris",
    year: 2015,
    summary:
      "Le 12 décembre 2015, lors de la COP21, 196 parties adoptent le premier accord universel sur le climat. Objectif : contenir le réchauffement nettement sous 2 °C et poursuivre les efforts pour le limiter à 1,5 °C.",
    impact:
      "Chaque pays doit désormais publier et renforcer tous les cinq ans ses engagements de réduction d'émissions : le climat devient un sujet de suivi permanent pour presque toute la planète.",
    source: "https://unfccc.int/process-and-meetings/the-paris-agreement",
    image: "/images/expositions/accord-de-paris.webp",
    imageAlt: "La tour Eiffel illuminée en vert pendant la COP21, à Paris",
    imageCredit: {
      author: "Yann Caradec",
      license: "CC BY-SA 2.0",
      source:
        "https://commons.wikimedia.org/wiki/File:-COP21_-_Human_Energy_%C3%A0_la_Tour_Eiffel_%C3%A0_Paris_-_-climatechange_(23205089919).jpg",
    },
  },
  {
    id: "kunming-montreal",
    roomId: "environnement",
    title: "Le cadre mondial pour la biodiversité",
    year: 2022,
    summary:
      "En décembre 2022, à la COP15, les pays adoptent le cadre mondial de Kunming-Montréal : 23 cibles pour stopper et inverser la perte de biodiversité, dont la protection d'au moins 30 % des terres et des mers d'ici 2030.",
    impact:
      "Pour la première fois, la protection de la nature reçoit un objectif chiffré et mondial, comme l'Accord de Paris l'a fait pour le climat.",
    source: "https://www.cbd.int/gbf",
    image: "/images/expositions/kunming-montreal.webp",
    imageAlt: "Séance d’adoption du cadre de Kunming-Montréal à la COP15",
    imageCredit: {
      author: "Julian Haber, UN Biodiversity",
      license: "CC BY 2.0",
      source:
        "https://commons.wikimedia.org/wiki/File:22dec19-COP15-Adoption-of-the-Kunming-Montreal-Framework-8881.jpg",
    },
  },
  {
    id: "couche-ozone",
    roomId: "environnement",
    title: "La couche d'ozone se reconstitue",
    year: 2023,
    summary:
      "En janvier 2023, le groupe d'experts soutenu par l'ONU confirme que près de 99 % des substances qui détruisent l'ozone ont été éliminées grâce au Protocole de Montréal. La couche d'ozone devrait retrouver son état de 1980 d'ici quatre décennies environ.",
    impact:
      "La preuve qu'un accord mondial peut réparer un problème planétaire. En bonus, l'élimination de ces gaz aide aussi à limiter le réchauffement climatique.",
    source:
      "https://wmo.int/news/media-centre/ozone-layer-recovery-track-helping-avoid-global-warming-05degc",
    image: "/images/expositions/couche-ozone.webp",
    imageAlt: "Carte satellite du trou de la couche d’ozone au-dessus de l’Antarctique en 2024",
    imageCredit: {
      author: "NASA",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Ozone_Hole_2024_Update.webp",
    },
  },
  {
    id: "traite-haute-mer",
    roomId: "environnement",
    title: "Le traité sur la haute mer",
    year: 2026,
    summary:
      "Adopté en 2023, l'accord sur la haute mer (BBNJ) entre en vigueur le 17 janvier 2026, après avoir dépassé les 60 ratifications. Il protège la biodiversité des eaux internationales, qui couvrent près des deux tiers de l'océan.",
    impact:
      "La haute mer, longtemps sans règles communes, peut désormais accueillir des aires marines protégées décidées collectivement.",
    source: "https://news.un.org/en/story/2026/01/1166762",
    image: "/images/expositions/traite-haute-mer.webp",
    imageAlt: "Un requin-baleine nage en pleine mer, la bouche ouverte",
    imageCredit: {
      author: "Matthew T. Rader",
      license: "CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Whale_Shark_(Rhincodon_typus)_with_open_mouth_in_La_Paz,_Mexico.jpg",
    },
  },

  // ── Santé ──────────────────────────────────────────────────────
  {
    id: "crispr-cas9",
    roomId: "sante",
    title: "Les ciseaux génétiques CRISPR-Cas9",
    year: 2012,
    summary:
      "En 2012, Emmanuelle Charpentier et Jennifer Doudna montrent qu'on peut utiliser CRISPR-Cas9 pour couper l'ADN à un endroit précis. Elles reçoivent le prix Nobel de chimie en 2020.",
    impact:
      "Modifier un gène devient rapide et peu coûteux. Les premiers traitements issus de CRISPR, contre des maladies du sang, sont approuvés en 2023.",
    source: "https://www.nobelprize.org/prizes/chemistry/2020/summary/",
    image: "/images/expositions/crispr-cas9.webp",
    imageAlt: "Modèle 3D de la protéine Cas9 accrochée à un brin d’ADN",
    imageCredit: {
      author: "Thomas Splettstoesser (scistyle.com)",
      license: "CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Cas9_5AXW.png",
    },
  },
  {
    id: "polio-afrique",
    roomId: "sante",
    title: "L'Afrique libérée de la polio sauvage",
    year: 2020,
    summary:
      "Le 25 août 2020, la Région africaine de l'OMS est certifiée exempte de poliovirus sauvage, quatre ans après le dernier cas détecté au Nigeria.",
    impact:
      "Le fruit de décennies de vaccination, jusque dans les villages les plus isolés. Plus de 90 % de la population mondiale vit désormais dans des régions libérées de la polio sauvage.",
    source:
      "https://www.who.int/news/item/25-08-2020-global-polio-eradication-initiative-applauds-who-african-region-for-wild-polio-free-certification",
    image: "/images/expositions/polio-afrique.webp",
    imageAlt: "Un enfant reçoit des gouttes de vaccin contre la polio au Nigeria",
    imageCredit: {
      author: "Asap_Kamal",
      license: "CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Polio_Vaccination_in_Nigeria.jpg",
    },
  },
  {
    id: "vaccins-arnm",
    roomId: "sante",
    title: "Les vaccins à ARN messager",
    year: 2020,
    summary:
      "Fin 2020, moins d'un an après l'apparition de la COVID-19, les premiers vaccins à ARN messager sont autorisés. Ils reposent sur les travaux de Katalin Karikó et Drew Weissman, prix Nobel de médecine 2023.",
    impact:
      "Un record de vitesse pour un vaccin, et une technologie que l'on peut adapter rapidement à de nouvelles maladies.",
    source: "https://www.nobelprize.org/prizes/medicine/2023/summary/",
    image: "/images/expositions/vaccins-arnm.webp",
    imageAlt: "Un flacon de vaccin contre la COVID-19",
    imageCredit: {
      author: "Whispyhistory",
      license: "CC0",
      source:
        "https://commons.wikimedia.org/wiki/File:COVID-19_vaccine_vial_(2024).jpg",
    },
  },
  {
    id: "vaccin-paludisme",
    roomId: "sante",
    title: "Le premier vaccin contre le paludisme",
    year: 2021,
    summary:
      "Le 6 octobre 2021, l'OMS recommande pour la première fois un vaccin contre le paludisme, le RTS,S, pour les enfants vivant dans les zones où la maladie circule beaucoup.",
    impact:
      "Le paludisme tue surtout de jeunes enfants en Afrique. Ce vaccin, utilisé avec les moustiquaires et les traitements, ajoute une nouvelle arme contre lui.",
    source:
      "https://www.who.int/news/item/06-10-2021-who-recommends-groundbreaking-malaria-vaccine-for-children-at-risk",
    image: "/images/expositions/vaccin-paludisme.webp",
    imageAlt: "Un moustique Anopheles, qui transmet le paludisme, en train de piquer",
    imageCredit: {
      author: "Jim Gathany, CDC",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Anopheles_stephensi.jpeg",
    },
  },

  // ── Technologie ────────────────────────────────────────────────
  {
    id: "boson-de-higgs",
    roomId: "technologie",
    title: "La découverte du boson de Higgs",
    year: 2012,
    summary:
      "Le 4 juillet 2012, le CERN annonce la découverte d'une nouvelle particule au Grand collisionneur de hadrons (LHC) : le boson de Higgs, prédit près de 50 ans plus tôt.",
    impact:
      "Il explique pourquoi les particules ont une masse. Sa découverte complète le Modèle standard de la physique et vaut le prix Nobel 2013 à François Englert et Peter Higgs.",
    source: "https://home.cern/science/physics/higgs-boson",
    image: "/images/expositions/boson-de-higgs.webp",
    imageAlt:
      "Trajectoires de particules d’une collision de protons enregistrée par le détecteur CMS du CERN en 2012",
    imageCredit: {
      author: "CMS Collaboration, CERN",
      license: "CC BY 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:CMS-PHO-EVENTS-2012-007-1.png",
    },
  },
  {
    id: "ondes-gravitationnelles",
    roomId: "espace",
    title: "Les ondes gravitationnelles détectées",
    year: 2015,
    summary:
      "Le 14 septembre 2015, les détecteurs LIGO captent pour la première fois des ondes gravitationnelles, produites par la fusion de deux trous noirs. Einstein les avait prédites un siècle plus tôt.",
    impact:
      "Une nouvelle façon d'observer l'Univers, non plus avec la lumière mais avec les vibrations de l'espace-temps. Prix Nobel de physique 2017.",
    source: "https://www.nobelprize.org/prizes/physics/2017/summary/",
    image: "/images/expositions/ondes-gravitationnelles.webp",
    imageAlt: "Simulation de deux trous noirs sur le point de fusionner",
    imageCredit: {
      author: "NASA Scientific Visualization Studio",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Black_Holes_Vertical_Video_(SVS14793_-_Binary_Black_Hole_Still).jpg",
    },
  },
  {
    id: "alphafold",
    roomId: "technologie",
    title: "AlphaFold prédit la forme des protéines",
    year: 2020,
    summary:
      "En 2020, l'intelligence artificielle AlphaFold prédit la forme 3D des protéines avec une précision proche des mesures en laboratoire, un problème resté ouvert pendant 50 ans.",
    impact:
      "Les structures de centaines de millions de protéines sont mises à disposition de tous les chercheurs. Prix Nobel de chimie 2024.",
    source: "https://www.nobelprize.org/prizes/chemistry/2024/summary/",
    image: "/images/expositions/alphafold.webp",
    imageAlt:
      "Une grande protéine dessinée en rubans : la structure prédite par AlphaFold (en bleu) se superpose presque parfaitement à celle mesurée en laboratoire (en vert)",
    imageCredit: {
      author:
        "Jumper et al., Nature 2021 (figure recadrée, fond assombri)",
      license: "CC BY 4.0",
      source: "https://commons.wikimedia.org/wiki/File:AlphaFold_2.png",
    },
  },
  {
    id: "james-webb",
    roomId: "espace",
    title: "Le télescope spatial James Webb",
    year: 2022,
    summary:
      "Lancé le 25 décembre 2021, le télescope James Webb dévoile ses premières images en juillet 2022. Il observe l'Univers en infrarouge depuis 1,5 million de kilomètres de la Terre.",
    impact:
      "Il voit des galaxies formées peu après le Big Bang et analyse l'atmosphère de planètes autour d'autres étoiles.",
    source: "https://science.nasa.gov/mission/webb/",
    image: "/images/expositions/james-webb.webp",
    imageAlt: "Les « Falaises cosmiques » de la nébuleuse de la Carène vues par le télescope James Webb",
    imageCredit: {
      author: "NASA, ESA, CSA, STScI",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:NASA%E2%80%99s_Webb_Reveals_Cosmic_Cliffs,_Glittering_Landscape_of_Star_Birth.jpg",
    },
  },

  // ── Technologie (ajouts) ───────────────────────────────────────
  {
    id: "fusion-nucleaire",
    roomId: "technologie",
    title: "L'ignition de la fusion nucléaire",
    year: 2022,
    summary:
      "Le 5 décembre 2022, au National Ignition Facility (États-Unis), 192 lasers frappent une minuscule capsule de combustible. Pour la première fois, la réaction de fusion libère plus d'énergie (3,15 mégajoules) que celle apportée par les lasers (2,05 mégajoules).",
    impact:
      "C'est la preuve scientifique que la fusion, l'énergie des étoiles, peut produire un gain d'énergie. Il reste un long chemin avant une centrale, mais un verrou étudié depuis plus de 60 ans vient de sauter.",
    source:
      "https://www.energy.gov/articles/doe-national-laboratory-makes-history-achieving-fusion-ignition",
    image: "/images/expositions/fusion-nucleaire.webp",
    imageAlt:
      "La chambre de cible sphérique du National Ignition Facility, hérissée d'instruments",
    imageCredit: {
      author: "Lawrence Livermore National Security",
      license: "CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:National_Ignition_Facility%27s_target_chamber.jpg",
    },
  },
  {
    id: "genome-complet",
    roomId: "technologie",
    title: "Le génome humain enfin complet",
    year: 2022,
    summary:
      "Le 31 mars 2022, le consortium Telomere-to-Telomere (T2T) publie la première séquence complète d'un génome humain, sans aucun trou. Le Projet génome humain, achevé en 2003, laissait encore environ 8 % de l'ADN impossible à lire.",
    impact:
      "Les régions enfin déchiffrées, longtemps hors de portée des machines, aident à mieux comprendre la diversité humaine et certaines maladies génétiques.",
    source:
      "https://www.genome.gov/news/news-release/Researchers-generate-the-first-complete-gapless-sequence-of-a-human-genome",
    image: "/images/expositions/genome-complet.webp",
    imageAlt: "Les 23 paires de chromosomes humains rangées côte à côte (caryotype)",
    imageCredit: {
      author: "National Human Genome Research Institute (NHGRI)",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:NHGRI_human_male_karyotype.png",
    },
  },

  // ── Espace (ajouts ; James Webb et les ondes gravitationnelles
  //    sont plus haut, déplacés depuis Technologie) ───────────────
  {
    id: "trou-noir",
    roomId: "espace",
    title: "La première image d'un trou noir",
    year: 2019,
    summary:
      "Le 10 avril 2019, la collaboration Event Horizon Telescope dévoile la première image d'un trou noir, au cœur de la galaxie M87, à 55 millions d'années-lumière. Huit radiotélescopes répartis sur la planète ont travaillé ensemble comme un télescope de la taille de la Terre.",
    impact:
      "On voit enfin l'ombre d'un trou noir, telle que la prévoyait la relativité générale d'Einstein. En 2022, la même équipe photographie Sagittarius A*, le trou noir au centre de notre galaxie.",
    source: "https://www.eso.org/public/news/eso1907/",
    image: "/images/expositions/trou-noir.webp",
    imageAlt:
      "Un anneau de lumière orangée autour de l'ombre sombre du trou noir de M87",
    imageCredit: {
      author: "Event Horizon Telescope Collaboration",
      license: "CC BY 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Black_hole_-_Messier_87.jpg",
    },
  },
  {
    id: "ingenuity",
    roomId: "espace",
    title: "Ingenuity vole sur Mars",
    year: 2021,
    summary:
      "Le 19 avril 2021, le petit hélicoptère Ingenuity, arrivé sur Mars avec le rover Perseverance, décolle et vole une quarantaine de secondes. C'est le premier vol motorisé et contrôlé sur une autre planète.",
    impact:
      "Prévu pour cinq vols d'essai, il en réalise 72 jusqu'en janvier 2024. Il ouvre la voie à l'exploration aérienne d'autres mondes.",
    source:
      "https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/",
    image: "/images/expositions/ingenuity.webp",
    imageAlt: "Le petit hélicoptère Ingenuity posé sur le sol rougeâtre de Mars",
    imageCredit: {
      author: "NASA/JPL-Caltech/ASU/MSSS",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Mastcam-Z_Gives_Ingenuity_a_Close-up.jpg",
    },
  },
  // ── 2006-2011 ──────────────────────────────────────────────────
  {
    id: "cellules-ips",
    roomId: "technologie",
    title: "Les cellules souches reprogrammées",
    year: 2006,
    summary:
      "En 2006, le Japonais Shinya Yamanaka montre qu'en introduisant seulement quelques gènes dans des cellules adultes de souris, on peut les reprogrammer en cellules souches capables de devenir n'importe quel type de cellule.",
    impact:
      "Ces cellules « iPS » s'obtiennent sans embryon : elles servent à étudier des maladies et ouvrent la voie à la médecine régénératrice. Prix Nobel de médecine 2012.",
    source: "https://www.nobelprize.org/prizes/medicine/2012/press-release/",
    image: "/images/expositions/cellules-ips.webp",
    imageAlt:
      "Une colonie ronde de cellules souches humaines reprogrammées, vue au microscope en couleurs",
    imageCredit: {
      author: "NIH, National Eye Institute",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Human_induced_pluripotent_stem_cell_colony_(51816035910).jpg",
    },
  },
  {
    id: "vaccin-hpv",
    roomId: "sante",
    title: "Un vaccin contre un cancer",
    year: 2006,
    summary:
      "Le 8 juin 2006, l'Agence américaine du médicament (FDA) autorise le Gardasil, premier vaccin conçu pour prévenir le cancer du col de l'utérus, causé par certains papillomavirus humains (HPV).",
    impact:
      // Corrigé : le vaccin contre l'hépatite B prévenait déjà le cancer du
      // foie ; le Gardasil est le premier conçu spécialement contre un cancer.
      "C'est le premier vaccin conçu spécialement pour prévenir un cancer. Dans les essais, il protège presque totalement contre l'infection durable par les deux types de papillomavirus les plus dangereux.",
    source:
      "https://web.archive.org/web/2006/http://www.fda.gov/bbs/topics/NEWS/2006/NEW01385.html",
    image: "/images/expositions/vaccin-hpv.webp",
    imageAlt:
      "La boîte du vaccin Gardasil 9, version plus récente du premier vaccin contre les papillomavirus",
    imageCredit: {
      author: "Aveaoz",
      license: "CC0",
      source:
        "https://commons.wikimedia.org/wiki/File:HPV_Vaccine_Gardasil_9_box.jpg",
    },
  },
  {
    id: "eau-mars",
    roomId: "espace",
    title: "De l'eau confirmée sur Mars",
    year: 2008,
    summary:
      "Le 31 juillet 2008, la NASA annonce que les instruments de la sonde Phoenix, posée près du pôle Nord de Mars, ont identifié de l'eau dans un échantillon de sol martien.",
    impact:
      "Phoenix voit même de la glace d'eau s'évaporer au fond des tranchées qu'elle creuse. Une clé pour comprendre l'histoire de Mars et préparer de futures missions.",
    source:
      "https://www.jpl.nasa.gov/news/nasa-spacecraft-confirms-martian-water-mission-extended/",
    image: "/images/expositions/eau-mars.webp",
    imageAlt:
      "Deux photos de la même tranchée creusée par Phoenix sur Mars, à quatre jours d'écart : des morceaux de glace blanche ont disparu",
    imageCredit: {
      author: "NASA/JPL-Caltech/University of Arizona/Texas A&M University",
      license: "Domaine public",
      source: "https://commons.wikimedia.org/wiki/File:Phoenix_Ice.jpg",
    },
  },
  {
    id: "kepler",
    roomId: "espace",
    title: "Kepler part chasser les exoplanètes",
    year: 2009,
    summary:
      "Le 6 mars 2009, le télescope spatial Kepler est lancé depuis Cap Canaveral. Sa mission : fixer en continu 150 000 étoiles pour repérer les planètes qui passent devant elles.",
    impact:
      "Kepler découvre des milliers d'exoplanètes et montre qu'il y a plus de planètes que d'étoiles dans notre galaxie.",
    source: "https://science.nasa.gov/mission/kepler/",
    image: "/images/expositions/kepler.webp",
    imageAlt:
      "Une fusée Delta II décolle de nuit dans un nuage de flammes, emportant le télescope Kepler",
    imageCredit: {
      author: "NASA/Regina Mitchell-Ryall, Tom Farrar",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Kepler_mission_Delta_II_liftoff.jpg",
    },
  },

  // ── Ajouts : faits vérifiés 2006-2026 ───────────────────────────
  // Environnement
  {
    id: "amendement-kigali",
    roomId: "environnement",
    kind: "fait",
    title: "L'amendement de Kigali",
    year: 2016,
    summary:
      "Le 15 octobre 2016, à Kigali (Rwanda), les pays du Protocole de Montréal décident de réduire les HFC, des gaz utilisés dans les climatiseurs et les réfrigérateurs. Ces gaz épargnent la couche d'ozone, mais réchauffent fortement le climat. L'accord entre en vigueur le 1er janvier 2019.",
    impact:
      "Appliqué pleinement, il pourrait éviter jusqu'à 0,4 °C de réchauffement d'ici la fin du siècle.",
    source:
      "https://www.unep.org/news-and-stories/press-release/world-takes-stand-against-powerful-greenhouse-gases-implementation",
    image: "/images/expositions/amendement-kigali.webp",
    imageAlt:
      "Climatiseurs accrochés sous les fenêtres d'un immeuble de Hong Kong, entre du linge qui sèche",
    imageCredit: {
      author: "Wilfredo Rodríguez (Wilfredor)",
      license: "CC0 1.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Building_Facade_in_Hong_Kong.jpg",
    },
  },
  {
    id: "droit-environnement-sain",
    roomId: "environnement",
    kind: "fait",
    title: "Un droit humain à un environnement sain",
    year: 2022,
    summary:
      "Le 28 juillet 2022, l'Assemblée générale des Nations unies reconnaît pour la première fois le droit à un environnement propre, sain et durable comme un droit humain. La résolution est adoptée par 161 voix pour, aucune contre et 8 abstentions.",
    impact:
      "Ce texte n'oblige pas les États, mais il leur donne une référence commune pour protéger ce droit dans leurs lois.",
    source: "https://digitallibrary.un.org/record/3983329",
    image: "/images/expositions/droit-environnement-sain.webp",
    imageAlt:
      "La salle de l'Assemblée générale des Nations unies à New York, vue en grand angle",
    imageCredit: {
      author: "Basil D Soufi",
      license: "CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:United_Nations_General_Assembly_Hall_(2).jpg",
    },
  },
  {
    id: "renouvelables-charbon",
    roomId: "environnement",
    kind: "fait",
    title: "Les renouvelables dépassent le charbon",
    year: 2025,
    summary:
      "Au premier semestre 2025, les énergies renouvelables produisent pour la première fois plus d'électricité dans le monde que le charbon : 34,3 % contre 33,1 %, selon le centre d'analyse Ember. Le solaire progresse à lui seul de 31 % en un an.",
    impact:
      "Le charbon, la façon la plus polluante de produire de l'électricité, n'est plus la première source d'électricité de la planète.",
    source:
      "https://ember-energy.org/latest-insights/global-electricity-mid-year-insights-2025/",
    image: "/images/expositions/renouvelables-charbon.webp",
    imageAlt:
      "Une rangée de panneaux solaires au milieu des champs, vue d'en haut",
    imageCredit: {
      author: "Département de l'Agriculture des États-Unis (USDA)",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Photovoltaic_Panels_Reap_Solar_Energy_on_Farms_(20240809-USDA-RD-DCK-0329).jpg",
    },
  },

  // Santé
  {
    id: "hepatite-c",
    roomId: "sante",
    kind: "fait",
    title: "Guérir l'hépatite C en quelques semaines",
    year: 2013,
    summary:
      "Le 6 décembre 2013, l'Agence américaine du médicament (FDA) autorise le sofosbuvir, un antiviral en comprimés contre l'hépatite C. Pour certains malades, c'est le premier traitement efficace sans injections d'interféron, aux lourds effets secondaires.",
    impact:
      "Selon l'OMS, ces nouveaux antiviraux guérissent aujourd'hui plus de 95 % des personnes infectées par l'hépatite C.",
    source: "https://www.hiv.gov/blog/fda-approves-sovaldi-for-chronic-hepatitis-c",
    image: "/images/expositions/hepatite-c.webp",
    imageAlt:
      "Un virus de l'hépatite C vu au microscope électronique, en fausses couleurs",
    imageCredit: {
      author: "NIAID et The Rockefeller University (M. T. Catanese, C. M. Rice)",
      license: "CC BY 2.0",
      source:
        "https://commons.wikimedia.org/wiki/File:HepatitisC.jpg",
    },
  },
  {
    id: "vaccin-ebola",
    roomId: "sante",
    kind: "fait",
    title: "Un vaccin contre Ebola",
    year: 2019,
    summary:
      "Le 12 novembre 2019, l'OMS valide (« préqualifie ») le premier vaccin contre la maladie à virus Ebola. Les agences de l'ONU peuvent désormais l'acheter pour protéger les pays les plus exposés.",
    impact:
      "Une maladie très souvent mortelle dispose enfin d'un vaccin reconnu pour protéger les soignants et les proches des malades.",
    source:
      "https://www.who.int/news/item/12-11-2019-who-prequalifies-ebola-vaccine-paving-the-way-for-its-use-in-high-risk-countries",
    image: "/images/expositions/vaccin-ebola.webp",
    imageAlt:
      "Le virus Ebola, long filament bleu enroulé, vu au microscope électronique",
    imageCredit: {
      author: "CDC/Cynthia Goldsmith",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Ebola_virus_virion.jpg",
    },
  },
  {
    id: "lenacapavir",
    roomId: "sante",
    kind: "fait",
    title: "Une injection deux fois par an contre le VIH",
    year: 2025,
    summary:
      "Le 14 juillet 2025, l'OMS recommande le lénacapavir, une injection à faire seulement deux fois par an pour se protéger du VIH. Elle s'ajoute aux autres moyens de prévention, comme le comprimé quotidien ou le préservatif.",
    impact:
      "Moins de prises, c'est une protection plus simple à suivre pour les personnes les plus exposées au virus.",
    source:
      "https://www.who.int/news/item/14-07-2025-who-recommends-injectable-lenacapavir-for-hiv-prevention",
    image: "/images/expositions/lenacapavir.webp",
    imageAlt:
      "Des particules du VIH (en vert) à la surface d'un globule blanc, au microscope électronique",
    imageCredit: {
      author: "CDC/C. Goldsmith, P. Feorino, E. L. Palmer, W. R. McManus",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:HIV-budding-Color.jpg",
    },
  },

  // Technologie (dont l'intelligence artificielle)
  {
    id: "alphago",
    roomId: "technologie",
    kind: "fait",
    title: "Une IA bat un champion de go",
    year: 2016,
    summary:
      "En mars 2016, à Séoul, le programme d'intelligence artificielle AlphaGo bat le champion sud-coréen Lee Sedol 4 parties à 1 au jeu de go. Ce jeu, aux possibilités innombrables, passait pour bien trop difficile pour les machines.",
    impact:
      "Une démonstration marquante de l'apprentissage automatique, que la même équipe appliquera ensuite à la biologie avec AlphaFold.",
    source: "https://www.nature.com/articles/nature.2016.19575",
    image: "/images/expositions/alphago.webp",
    imageAlt:
      "Des pierres noires et blanches posées sur un plateau de go en bois",
    imageCredit: {
      author: "Dietmar Rabich",
      license: "CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Go_--_2021_--_6732.jpg",
    },
  },
  {
    id: "internet-moitie",
    roomId: "technologie",
    kind: "fait",
    title: "La moitié de l'humanité en ligne",
    year: 2018,
    summary:
      "Fin 2018, selon l'Union internationale des télécommunications (UIT), agence de l'ONU, 51,2 % de la population mondiale utilise Internet, soit 3,9 milliards de personnes. Pour la première fois, plus de la moitié de l'humanité est connectée.",
    impact:
      "Internet devient l'outil de la majorité, mais les écarts restent forts : en Afrique, environ une personne sur quatre est alors en ligne.",
    source: "https://www.itu.int/en/mediacentre/Pages/2018-PR40.aspx",
    image: "/images/expositions/internet-moitie.webp",
    imageAlt:
      "Un câble à fibre optique enroulé, dont l'extrémité brille d'une lumière rouge",
    imageCredit: {
      author: "Hustvedt",
      license: "CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Fiber_optic_illuminated.jpg",
    },
  },
  {
    id: "reglement-ia",
    roomId: "technologie",
    kind: "fait",
    title: "Une loi pour encadrer l'IA",
    year: 2024,
    summary:
      "Le 1er août 2024, le règlement européen sur l'intelligence artificielle entre en vigueur. La Commission européenne le présente comme la première réglementation complète de l'IA au monde : il classe les systèmes selon leur niveau de risque et interdit certains usages.",
    impact:
      "Ses règles s'appliquent par étapes, la plupart à partir du 2 août 2026.",
    source: "https://commission.europa.eu/news/ai-act-enters-force-2024-08-01_en",
    image: "/images/expositions/reglement-ia.webp",
    imageAlt:
      "L'hémicycle du Parlement européen à Strasbourg, vu depuis la tribune du public",
    imageCredit: {
      author: "Sebastian Wallroth",
      license: "CC BY 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Hemicycle_of_the_European_Parliament,_Strasbourg_2023_001.jpg",
    },
  },

  // Espace
  {
    id: "rosetta-philae",
    roomId: "espace",
    kind: "fait",
    title: "Philae se pose sur une comète",
    year: 2014,
    summary:
      "Le 12 novembre 2014, le petit robot Philae, largué par la sonde européenne Rosetta, se pose sur la comète 67P/Tchourioumov-Guérassimenko. C'est le premier atterrissage sur une comète de l'histoire.",
    impact:
      "Rosetta et Philae étudient de près ces vestiges de la naissance du système solaire.",
    source:
      "https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Touchdown!_Rosetta_s_Philae_probe_lands_on_comet",
    image: "/images/expositions/rosetta-philae.webp",
    imageAlt:
      "La comète 67P, rocher sombre à deux lobes, photographiée par la sonde Rosetta",
    imageCredit: {
      author: "ESA/Rosetta/NAVCAM",
      license: "CC BY-SA 3.0 IGO",
      source:
        "https://commons.wikimedia.org/wiki/File:Comet_67P_on_19_September_2014_NavCam_mosaic.jpg",
    },
  },
  {
    id: "dart",
    roomId: "espace",
    kind: "fait",
    title: "Dévier un astéroïde",
    year: 2022,
    summary:
      "Le 26 septembre 2022, la sonde DART de la NASA percute volontairement le petit astéroïde Dimorphos, qui ne menaçait pas la Terre. L'impact raccourcit de 32 minutes le temps qu'il met à tourner autour d'un plus gros astéroïde.",
    impact:
      "Pour la première fois, l'humanité prouve qu'elle peut modifier la trajectoire d'un astéroïde, une piste pour protéger un jour la Terre.",
    source:
      "https://www.nasa.gov/news-release/nasa-confirms-dart-mission-impact-changed-asteroids-motion-in-space/",
    image: "/images/expositions/dart.webp",
    imageAlt:
      "L'astéroïde Dimorphos, couvert de rochers, dans la dernière image complète prise par DART avant l'impact",
    imageCredit: {
      author: "NASA/Johns Hopkins APL",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Last_image_showing_all_of_Dimorphos_by_DART.png",
    },
  },
  {
    id: "chandrayaan-3",
    roomId: "espace",
    kind: "fait",
    title: "Un atterrissage près du pôle Sud de la Lune",
    year: 2023,
    summary:
      "Le 23 août 2023, le module de la mission indienne Chandrayaan-3 se pose près du pôle Sud de la Lune, une première. L'Inde devient le quatrième pays à réussir un atterrissage en douceur sur la Lune.",
    impact:
      "Cette région intéresse les scientifiques, car elle pourrait abriter de la glace d'eau utile aux futures missions.",
    source:
      "https://www.aljazeera.com/news/2023/8/23/india-lands-chandrayaan-3-craft-on-moon-asserting-its-place-in-space-tech",
    image: "/images/expositions/chandrayaan-3.webp",
    imageAlt:
      "Le sol lunaire criblé de cratères autour du site d'atterrissage de Chandrayaan-3, vu par la sonde LRO",
    imageCredit: {
      author: "NASA/GSFC/Arizona State University",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:NASA%E2%80%99s_LRO_imagery_of_Chandrayaan-3_Landing_Site.png",
    },
  },

  // Culture et société : sport, cinéma, politique
  {
    id: "record-100-metres",
    roomId: "societe",
    kind: "fait",
    title: "9,58 secondes sur 100 mètres",
    year: 2009,
    summary:
      "Le 16 août 2009, aux Championnats du monde d'athlétisme de Berlin, le Jamaïcain Usain Bolt court le 100 mètres en 9,58 secondes. Il bat son propre record du monde de 11 centièmes de seconde.",
    impact:
      "C'est la plus forte amélioration du record du 100 mètres depuis l'arrivée du chronométrage électronique.",
    source:
      "https://worldathletics.org/news/news/bolt-again-958-world-record-in-berlin-updat",
    image: "/images/expositions/record-100-metres.webp",
    imageAlt:
      "Le stade olympique de Berlin et sa piste bleue pendant les Championnats du monde d'athlétisme, le 16 août 2009",
    imageCredit: {
      author: "Tobi 87",
      license: "CC BY 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Berliner_Olympiastadion_day.jpg",
    },
  },
  {
    id: "objectifs-developpement-durable",
    roomId: "societe",
    kind: "fait",
    title: "Les 17 objectifs de développement durable",
    year: 2015,
    summary:
      "Le 25 septembre 2015, les 193 États membres des Nations unies adoptent le Programme de développement durable à l'horizon 2030. Il fixe 17 objectifs, comme éliminer la pauvreté, garantir une éducation de qualité ou lutter contre le changement climatique.",
    impact:
      "Tous les pays partagent ainsi une même feuille de route jusqu'en 2030.",
    source: "https://news.un.org/en/story/2015/09/509732",
    image: "/images/expositions/objectifs-developpement-durable.webp",
    imageAlt:
      "Les drapeaux des États membres devant le siège des Nations unies à New York",
    imageCredit: {
      author: "USAID",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:United_Nations_Headquarters_(5013024600).jpg",
    },
  },
  {
    id: "parasite-oscars",
    roomId: "societe",
    kind: "fait",
    title: "Un film en coréen sacré aux Oscars",
    year: 2020,
    summary:
      "Le 9 février 2020, Parasite, du réalisateur sud-coréen Bong Joon-ho, devient le premier film qui n'est pas en anglais à remporter l'Oscar du meilleur film. Il avait déjà reçu la Palme d'or au Festival de Cannes en 2019.",
    impact:
      "Une reconnaissance historique pour un cinéma venu d'ailleurs, salué par le public du monde entier.",
    source:
      "https://www.festival-cannes.com/en/press/press-releases/parasite-the-2019-palme-d-or-winner-triumphs-at-the-oscars-2020/",
    image: "/images/expositions/parasite-oscars.webp",
    imageAlt:
      "Le réalisateur Bong Joon-ho (au centre, micro en main) répond au public après une projection de Parasite, en 2019",
    imageCredit: {
      author: "Jennifer 8. Lee",
      license: "CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Bong_Joon-ho_at_Parasite_Q%26A_Telluride_Film_Festival_2019.jpg",
    },
  },
  {
    id: "jeux-paris-2024",
    roomId: "societe",
    kind: "fait",
    title: "Des Jeux olympiques à parité",
    year: 2024,
    summary:
      "Pour les Jeux olympiques de Paris, du 26 juillet au 11 août 2024, le Comité international olympique attribue pour la première fois autant de places aux femmes qu'aux hommes. À Rio, en 2016, les femmes représentaient 45,6 % des athlètes.",
    impact:
      "Une étape majeure vers l'égalité entre femmes et hommes dans le sport de haut niveau.",
    source:
      "https://olympics.com/en/news/paris-2024-first-games-to-achieve-full-gender-parity",
    image: "/images/expositions/jeux-paris-2024.webp",
    imageAlt:
      "Les tribunes du Stade de France pendant les épreuves d'athlétisme des Jeux de Paris 2024",
    imageCredit: {
      author: "Pronoia",
      license: "CC0 1.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Paris_2024_Summer_Olympics_-_Stade_de_France_(Preliminaries_Athletics).jpg",
    },
  },

  // ── Projections imaginées 2027-2046 ─────────────────────────────
  // Ce ne sont PAS des faits : l'interface les signale toujours comme
  // « Projection imaginée, pas un fait ». Le résumé raconte l'avenir imaginé ;
  // `impact` donne la tendance réelle sur laquelle il s'appuie, et `source`
  // la référence de cette tendance. Illustrations : SVG dessinés pour le musée
  // (pas de crédit externe, l'interface affiche « Illustration imaginée »).

  // Environnement
  {
    id: "aires-protegees-2030",
    roomId: "environnement",
    kind: "projection",
    title: "30 % de la planète protégée",
    year: 2030,
    summary:
      "Imaginons : en 2030, les pays tiennent la promesse de Kunming-Montréal. 30 % des terres et 30 % des océans sont protégés, des forêts tropicales jusqu'à la haute mer.",
    impact:
      "Tendance réelle : en 2024, les aires protégées couvrent 17,6 % des terres et 8,4 % des océans, selon le rapport Protected Planet. Pour atteindre 30 % en 2030, il faut encore protéger 12,4 % des terres et 21,6 % des océans.",
    source:
      "https://www.unep.org/news-and-stories/press-release/world-must-act-faster-protect-30-planet-2030",
    image: "/images/projections/aires-protegees-2030.svg",
    imageAlt:
      "Illustration imaginée : un globe dont près d'un tiers des terres et des mers est entouré d'un tracé protecteur",
  },
  {
    id: "ozone-retabli",
    roomId: "environnement",
    kind: "projection",
    title: "La couche d'ozone guérie",
    year: 2040,
    summary:
      "Imaginons : en 2040, la couche d'ozone retrouve, presque partout sur la planète, son épaisseur de 1980, d'avant l'apparition du trou. Les rayons ultraviolets dangereux sont de nouveau bien filtrés.",
    impact:
      "Tendance réelle : selon l'évaluation scientifique de l'ONU publiée en janvier 2023, si les règles actuelles sont maintenues, l'ozone retrouvera son niveau de 1980 vers 2040 dans la plupart du monde, vers 2045 au-dessus de l'Arctique et vers 2066 au-dessus de l'Antarctique.",
    source:
      "https://www.unep.org/news-and-stories/press-release/ozone-layer-recovery-track-helping-avoid-global-warming-05degc",
    image: "/images/projections/ozone-retabli.svg",
    imageAlt:
      "Illustration imaginée : la Terre entourée d'une couche d'ozone continue qui renvoie les rayons du Soleil",
  },

  // Santé
  {
    id: "fin-sida",
    roomId: "sante",
    kind: "projection",
    title: "Le sida n'est plus une menace",
    year: 2035,
    summary:
      "Imaginons : en 2035, grâce aux traitements et aux injections de prévention, les nouvelles infections au VIH deviennent rares. Le sida cesse d'être une menace pour la santé publique mondiale.",
    impact:
      "Tendance réelle : selon l'ONUSIDA, il y a encore eu environ 1,3 million de nouvelles infections au VIH en 2023, et le monde n'est pas en voie de mettre fin au sida d'ici à 2030, l'objectif fixé.",
    source:
      "https://www.unaids.org/en/resources/presscentre/pressreleaseandstatementarchive/2024/july/20240722_global-aids-update",
    image: "/images/projections/fin-sida.svg",
    imageAlt:
      "Illustration imaginée : un ruban de solidarité dont la courbe des nouvelles infections descend jusqu'à presque zéro",
  },
  {
    id: "cancer-col",
    roomId: "sante",
    kind: "projection",
    title: "Le cancer du col de l'utérus recule partout",
    year: 2042,
    summary:
      "Imaginons : en 2042, grâce au vaccin contre les papillomavirus et au dépistage, de nombreux pays passent sous le seuil d'élimination fixé par l'OMS : moins de 4 cas pour 100 000 femmes.",
    impact:
      "Tendance réelle : en 2020, l'OMS a adopté une stratégie pour éliminer ce cancer, avec trois objectifs pour 2030 : 90 % des filles vaccinées avant 15 ans, 70 % des femmes dépistées et 90 % des malades soignées.",
    source: "https://www.who.int/initiatives/cervical-cancer-elimination-initiative",
    image: "/images/projections/cancer-col.svg",
    imageAlt:
      "Illustration imaginée : trois jauges remplies à 90, 70 et 90 %, à côté d'un bouclier",
  },

  // Technologie
  {
    id: "humanite-connectee",
    roomId: "technologie",
    kind: "projection",
    title: "Toute l'humanité en ligne",
    year: 2033,
    summary:
      "Imaginons : en 2033, les dernières grandes régions sans réseau sont raccordées. Presque chaque personne sur Terre peut accéder à Internet, à l'école, au travail ou chez elle.",
    impact:
      "Tendance réelle : selon l'Union internationale des télécommunications, environ 6 milliards de personnes utilisent Internet en 2025, soit trois sur quatre. Environ 2,2 milliards restent hors ligne, surtout dans les pays à faible revenu.",
    source:
      "https://www.itu.int/en/mediacentre/Pages/PR-2025-11-17-facts-and-figures.aspx",
    image: "/images/projections/humanite-connectee.svg",
    imageAlt:
      "Illustration imaginée : un réseau de points lumineux relie tous les continents d'un globe",
  },
  {
    id: "iter-fusion",
    roomId: "technologie",
    kind: "projection",
    title: "ITER allume la fusion",
    year: 2039,
    summary:
      "Imaginons : en 2039, le réacteur international ITER, construit en France, réussit ses premières réactions de fusion avec du deutérium et du tritium, le combustible envisagé pour de futures centrales.",
    impact:
      "Tendance réelle : selon le calendrier présenté par ITER en 2024, la recherche sur la machine doit commencer en 2034 et les essais avec du deutérium et du tritium en 2039, quatre ans plus tard que prévu auparavant.",
    source:
      "https://iter.org/sites/default/files/media/2024-07/baseline_press_conference_summary_july-2024_b.pdf",
    image: "/images/projections/iter-fusion.svg",
    imageAlt:
      "Illustration imaginée : un anneau de plasma brillant à l'intérieur d'un réacteur en forme de tore",
  },

  // Espace
  {
    id: "apophis",
    roomId: "espace",
    kind: "projection",
    title: "Apophis frôle la Terre",
    year: 2029,
    summary:
      "Imaginons : le 13 avril 2029, des millions de personnes lèvent les yeux pour suivre à l'œil nu l'astéroïde Apophis, qui passe plus près de la Terre que certains satellites. Une sonde l'accompagne ensuite pour l'étudier de près.",
    impact:
      "Tendance réelle : la NASA a calculé qu'Apophis passera sans danger le 13 avril 2029, à environ 32 000 km de la surface de la Terre. La sonde OSIRIS-APEX doit ensuite l'étudier.",
    source: "https://science.nasa.gov/solar-system/asteroids/apophis-facts/",
    image: "/images/projections/apophis.svg",
    imageAlt:
      "Illustration imaginée : un astéroïde passe à l'intérieur de l'orbite de satellites, près de la Terre",
  },
  {
    id: "terre-jumelle",
    roomId: "espace",
    kind: "projection",
    title: "Le portrait d'une autre Terre",
    year: 2046,
    summary:
      "Imaginons : en 2046, un télescope spatial photographie pour la première fois une petite planète rocheuse qui tourne autour d'une étoile semblable au Soleil, à une distance où l'eau pourrait rester liquide.",
    impact:
      "Tendance réelle : la NASA prépare l'Habitable Worlds Observatory, un télescope conçu pour photographier directement environ 25 planètes potentiellement habitables. Son lancement est envisagé dans les années 2040.",
    source:
      "https://science.nasa.gov/astrophysics/programs/habitable-worlds-observatory/",
    image: "/images/projections/terre-jumelle.svg",
    imageAlt:
      "Illustration imaginée : une étoile masquée par un télescope, et un petit point bleu qui tourne autour",
  },

  // Culture et société
  {
    id: "jo-afrique",
    roomId: "societe",
    kind: "projection",
    title: "Les Jeux olympiques en Afrique",
    year: 2036,
    summary:
      "Imaginons : en 2036, une ville africaine accueille pour la première fois les Jeux olympiques d'été. Athlètes et public du monde entier se retrouvent sur le continent.",
    impact:
      "Tendance réelle : du 31 octobre au 13 novembre 2026, Dakar, au Sénégal, a accueilli les Jeux olympiques de la jeunesse, le premier événement olympique organisé en Afrique.",
    source:
      "https://www.olympics.com/ioc/news/dakar-2026-youth-olympic-games-open-in-historic-first-for-africa",
    image: "/images/projections/jo-afrique.svg",
    imageAlt:
      "Illustration imaginée : une piste d'athlétisme ovale vue d'en haut, posée sur la silhouette de l'Afrique",
  },
  {
    id: "ecole-pour-tous",
    roomId: "societe",
    kind: "projection",
    title: "Tous les enfants à l'école",
    year: 2045,
    summary:
      "Imaginons : en 2045, pour la première fois, presque tous les enfants et adolescents du monde vont à l'école.",
    impact:
      "Tendance réelle : selon l'UNESCO, 272 millions d'enfants et de jeunes n'étaient pas scolarisés en 2023, un chiffre en hausse. L'objectif d'une éducation pour tous en 2030 paraît hors de portée.",
    source:
      "https://world-education-blog.org/2025/06/09/the-out-of-school-population-is-higher-than-previously-thought-and-rising/",
    image: "/images/projections/ecole-pour-tous.svg",
    imageAlt:
      "Illustration imaginée : une rangée de pupitres tous occupés, sous un tableau",
  },
];
