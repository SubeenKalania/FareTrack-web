function Button({ text, variant = "primary", onClick, className="" , disabled}) {
  const styles = {
    primary:
      "items-center justify-center shadow-[0px_1px_30px] shadow-buttonShadow/30 text-black hover:text-black bg-buttonBg hover:bg-buttonHoverBg hover:shadow-buttonShadow/50 rounded-xl px-4 py-3   active:translate-y-1  active:shadow-sm active:bg-buttonBg font-semibold",
    secondary:
      "border border-accentColor/40 text-accentColor hover:bg-accentColor/10 px-4 h-10 rounded-xl",
  };
  return (
    <>
      <button
        onClick={onClick}
        disabled={disabled}
        className={`cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 transition duration-200 ${styles[variant]} ${className}`}
      >
        {text}
      </button>
    </>
  );
}
export default Button;
