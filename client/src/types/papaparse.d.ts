declare module 'papaparse' {
  type ParseResult<T = any> = {
    data: T[];
    errors: any[];
    meta: any;
  };

  type ParseConfig = {
    header?: boolean;
    skipEmptyLines?: boolean;
    complete?: (results: ParseResult) => void;
    error?: (error: any) => void;
  };

  const Papa: {
    parse: (input: File | string, config?: ParseConfig) => void;
  };

  export default Papa;
}
