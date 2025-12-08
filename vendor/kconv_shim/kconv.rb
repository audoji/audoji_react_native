# Kconv shim for Ruby 3.4 compatibility
# CFPropertyList requires kconv which was removed in Ruby 3.4
module Kconv
  def self.toeuc(str)
    str.encode('EUC-JP', 'UTF-8', invalid: :replace, undef: :replace)
  end
  
  def self.tosjis(str)
    str.encode('Shift_JIS', 'UTF-8', invalid: :replace, undef: :replace)
  end
  
  def self.toutf8(str)
    str.encode('UTF-8', 'EUC-JP', invalid: :replace, undef: :replace) rescue str.encode('UTF-8', 'Shift_JIS', invalid: :replace, undef: :replace) rescue str.force_encoding('UTF-8')
  end
end
