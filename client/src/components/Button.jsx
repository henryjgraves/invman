import className from "classnames";


const Button = ({
    children,
    primary,
    secondary,
    success,
    warning,
    danger,
    rounded,
    outline,
    ...rest
}) => {

    const classes = className(
        rest.className,

        "flex px-3 py-1.5 border hover:cursor-pointer flex-col items-center",
        {
            "border-blue-600 bg-blue-600 text-white hover:bg-blue-500": primary,
            "border-gray-900 bg-black text-white hover:bg-gray-800": secondary,
            "border-green-700 bg-green-700 text-white hover:bg-green-600": success,
            "border-yellow-400 bg-yellow-400 text-white hover:bg-yellow-500": warning,
            "border-red-500 bg-red-500 text-white hover:bg-red-600": danger,
            "rounded-full": rounded,
            "bg-white": outline,
            "text-blue-500": outline && primary,
            "text-gray-900": outline && secondary,
            "text-green-500": outline && success,
            "text-yellow-400": outline && warning,
            "text-red-500": outline && danger,
        },
    );

    return (
        <button  {...rest} className={classes} >
            {children}
        </button>
    );
};

Button.propTypes = {
    checkButtonType: ({ primary, secondary, success, warning, danger }) => {
        const count =
            Number(!!primary) +
            Number(!!secondary) +
            Number(!!success) +
            Number(!!warning) +
            Number(!!danger);
        if (count > 1) {
            return new Error("Only one button type can be specified.");
        }
    },
};

export default Button;
