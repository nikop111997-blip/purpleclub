
const cards = [
  {
    id: 1,
    title: "FOR THE MOMENTS THAT DESERVE TO BE REMEMBERED",
    subtitle: "Celebrate every beautiful beginning",
  },
  {
    id: 2,
    title: "WHERE TRADITIONS MEET TIMELESS ELEGANCE",
    subtitle: "Creating memories beyond expectations",
  },
  {
    id: 3,
    title: "EVERY CELEBRATION HAS A STORY",
    subtitle: "Let yours be extraordinary",
  },
  {
    id: 4,
    title: "MAKING YOUR SPECIAL DAYS ETERNAL",
    subtitle: "Crafted with love and heritage",
  },
];



export default function HeritageCards() {
  return (
    <section className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-12">
      
<div>
  <p className="text-2xl border-r pr-6">
    Become the Founding Member of Purple Club in Your City
  </p>
</div>

<div>
  <p className="text-2xl border-r px-6">
    Build Your Community. Become a Charter Member of Purple Club.
  </p>
</div>

<div>
  <p className="text-2xl pl-6">
    Lead the Movement. Become a Charter Coach and Bring Purple Club to Life.
  </p>
</div>

      
    </section>
  );
}
