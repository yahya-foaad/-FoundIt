import { Link } from "react-router-dom";
const Page404 = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center gap-4 p-6">
      <h1 className="text-7xl font-bold">404</h1>
      <p className="text-xl">الصفحة اللي بتدور عليها مش موجودة</p>
      <Link to="/" className="px-5 py-2 rounded-lg bg-blue-600 text-white">
        ارجع للرئيسية
      </Link>
    </div>
  );
};

export default Page404;
