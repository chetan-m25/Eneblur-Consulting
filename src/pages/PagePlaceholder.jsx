function PagePlaceholder({ title }) {
  return (
    <section className="mx-auto flex min-h-[calc(100svh-11rem)] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-[#f8fafc] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-base leading-7 text-[#94a3b8]">
          This page is coming soon.
        </p>
      </div>
    </section>
  );
}

export default PagePlaceholder;
